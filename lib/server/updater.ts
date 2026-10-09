import { run } from "@/lib/server/monitor";

export type UpdateTarget = "hermes" | "9router";

export const UPDATE_TARGETS: readonly UpdateTarget[] = ["hermes", "9router"];

export interface UpdateStep {
  label: string;
  command: string;
  status: "ok" | "failed";
  output: string | null;
}

export interface UpdateResult {
  target: UpdateTarget;
  ok: boolean;
  steps: UpdateStep[];
}

const HERMES_BIN = "/home/liinz/.hermes/hermes-agent/.hermes/bin/hermes";
const NPM_BIN = "/home/liinz/.nvm/versions/node/v24.21.0/bin/npm";

const UPDATE_COMMANDS: Record<UpdateTarget, { label: string; command: string; timeout: number }> = {
  hermes: {
    label: "Update hermes",
    command: `${HERMES_BIN} update --yes 2>&1`,
    timeout: 300000,
  },
  "9router": {
    label: "Update 9router",
    command: `${NPM_BIN} install -g 9router@latest 2>&1`,
    timeout: 300000,
  },
};

const RESTART_COMMANDS: Record<UpdateTarget, { label: string; command: string }> = {
  hermes: {
    label: "Restart hermes services",
    command: "systemctl --user restart hermes-gateway hermes-dashboard 2>&1",
  },
  "9router": {
    label: "Restart 9router",
    command: "systemctl --user restart 9router 2>&1",
  },
};

/** Run the update + restart flow for a target, collecting step logs. */
export async function runUpdate(target: UpdateTarget): Promise<UpdateResult> {
  const steps: UpdateStep[] = [];

  const upd = UPDATE_COMMANDS[target];
  // Fail fast with a clear error if the required binary is missing.
  const bin = upd.command.split(" ")[0] ?? "";
  const binOut = await run(`test -x "${bin}" && echo ok`, 3000);
  if (binOut !== "ok") {
    steps.push({
      label: upd.label,
      command: upd.command,
      status: "failed",
      output: `binary tidak ditemukan atau tidak executable: ${bin}`,
    });
    return { target, ok: false, steps };
  }

  const updOut = await run(upd.command, upd.timeout);
  const updOk = updOut !== null;
  steps.push({ label: upd.label, command: upd.command, status: updOk ? "ok" : "failed", output: updOut });

  if (!updOk) {
    return { target, ok: false, steps };
  }

  const rst = RESTART_COMMANDS[target];
  const rstOut = await run(rst.command, 30000);
  // systemctl restart prints nothing on success; run() returns "" (not null) on success.
  const rstOk = rstOut !== null;
  steps.push({ label: rst.label, command: rst.command, status: rstOk ? "ok" : "failed", output: rstOut });

  return { target, ok: rstOk, steps };
}

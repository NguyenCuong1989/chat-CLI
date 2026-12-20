import { fsModule } from "./fs/index.js";
import { notesModule } from "./notes/index.js";
import { planModule } from "./plan/index.js";
import { shellModule } from "./shell/index.js";
import { systemModule } from "./system/index.js";

/** The only wiring point: adding a module here makes its tools visible to the model. */
export const defaultModules = [systemModule, shellModule, fsModule, planModule, notesModule] as const;

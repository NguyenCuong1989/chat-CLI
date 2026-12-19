import { fsModule } from "./fs/index.js";
import { notesModule } from "./notes/index.js";
import { planModule } from "./plan/index.js";
import { pleModule } from "./ple/index.js";
import { shellModule } from "./shell/index.js";

/** The only wiring point: adding a module here makes its tools visible to the model. */
export const defaultModules = [shellModule, fsModule, planModule, notesModule, pleModule] as const;

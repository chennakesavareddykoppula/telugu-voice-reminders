// Types for the bindings the tests read through `env` from "cloudflare:workers".
declare namespace Cloudflare {
  interface Env {
    APP_TOKEN: string;
    VERSION: string;
    DAILY_CAP: string;
    USAGE: KVNamespace;
    AI: import("../src/parse").AiLike;
  }
}

declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import("../src/index");
  }
}

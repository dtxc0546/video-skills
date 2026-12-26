import {Config} from '@remotion/cli/config';
// Use the browser pinned to the installed renderer for repeatable captures.
Config.setChromeMode('headless-shell');
Config.setTimeoutInMilliseconds(120000);

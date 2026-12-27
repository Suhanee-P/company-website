import {renderOffline,writeIfRequested} from '../offline.mjs';

export const renderApp=()=>renderOffline(import.meta.url);
await writeIfRequested(import.meta.url);

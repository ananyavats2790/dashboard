/* logger that obeys REACT_APP_DEBUG=true */
const ON = import.meta.env.REACT_APP_DEBUG === 'true';
export default {
  dbg : (...m:any[]) => ON && console.debug('[DBG]',...m),
  info: (...m:any[]) => ON && console.info ('[INF]',...m),
  warn: (...m:any[]) => ON && console.warn ('[WRN]',...m),
  err : (...m:any[]) => console.error('[ERR]',...m)        // always show
};

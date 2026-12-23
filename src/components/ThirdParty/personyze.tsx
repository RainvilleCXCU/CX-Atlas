/**
 * Personyze, rendered into the server HTML <head> from _document.tsx.
 *
 * These tags must be in the initial HTML, not injected by next/script:
 *  - hold-0.js and the early-access snippet only work while the document is
 *    still parsing and before first paint. The snippet bails out immediately if
 *    `document.readyState != 'loading'` or a paint entry exists, so under
 *    `afterInteractive` (the previous setup) it never did anything.
 *  - stat-track-lib.js is preloaded and its loader runs inline while <head>
 *    parses, so it downloads in parallel with the Next bundle instead of
 *    waiting for hydration.
 *
 * Trade-off: the early-access snippet hides the elements Personyze targets
 * (selectors supplied by hold-0.js) until Personyze responds, capped by the
 * 3s pz-prehide removal timer below.
 *
 * Configured from the WP third-party settings (personyzeEnabled/personyzeId,
 * WP admin > third-party settings), which _document reads out of the page's
 * server props. NEXT_PUBLIC_PERSONYZE_ID / NEXT_PUBLIC_PERSONYZE_DOMAINS are
 * optional local/dev overrides and are inlined at build time.
 * Tracked domains stay on DEFAULT_DOMAINS (the WP personyzeDomains value was
 * never used by the previous setup either).
 */
const DEFAULT_DOMAINS = 'connexuscu.org *.connexuscu.org';

export interface PersonyzeSettings {
	personyzeEnabled?: string | boolean | null;
	personyzeId?: string | number | null;
}

/**
 * Pull the WP third-party settings (queried via the ThirdParty fragment) out of
 * a Faust page's props:
 *  - WP template pages:          pageProps.__TEMPLATE_QUERY_DATA__
 *  - getNextServerSideProps pages: pageProps.data
 * The Apollo cache is a last resort only: ROOT_QUERY layout is an Apollo
 * internal and changes if the field ever takes arguments or an id.
 *
 * Any page that should run Personyze must include thirdPartySettings in its
 * query. A Faust page without it logs a server warning instead of silently
 * dropping Personyze.
 */
export function getPersonyzeSettings(pageProps: any): PersonyzeSettings | undefined {
	const settings = pageProps?.__TEMPLATE_QUERY_DATA__?.thirdPartySettings
		?? pageProps?.data?.thirdPartySettings
		?? pageProps?.__APOLLO_STATE__?.ROOT_QUERY?.thirdPartySettings
		?? undefined;

	if (!settings && pageProps?.__APOLLO_STATE__) {
		console.warn('[personyze] Page has Faust data but no thirdPartySettings; Personyze not rendered.');
	}
	return settings;
}

function resolveId(settings?: PersonyzeSettings): number {
	const envId = parseInt(process.env.NEXT_PUBLIC_PERSONYZE_ID ?? '', 10);
	if (envId) return envId;
	const enabled = settings?.personyzeEnabled;
	if (enabled !== true && enabled !== 'true') return 0;
	return parseInt(String(settings?.personyzeId ?? ''), 10) || 0;
}

export function PersonyzeHead({ settings }: { settings?: PersonyzeSettings }): React.JSX.Element | null {
	const id = resolveId(settings);
	if (!id) return null;
	const domains = process.env.NEXT_PUBLIC_PERSONYZE_DOMAINS || DEFAULT_DOMAINS;

	// String.raw: keep the vendor regex escapes (\b, \w, \s) intact.
	const earlyAccess = String.raw`(function(w,d,p,E){var M='pz_ps_${id}',B='pz_ea_off_${id}',P,n,s,f,g,u,l,q,o,v,h,i,F,L;function H(){var s=d.getElementById('pz-prehide'),t,i;if(!p.length)return;if(s){t=s.textContent;i=t.indexOf('{');s.textContent=t.slice(0,i)+','+p.join(',')+t.slice(i)}else{s=d.createElement('style');s.id='pz-prehide';s.textContent=p.join(',')+'{visibility:hidden!important}';(d.head||d.documentElement).appendChild(s)}}function R(){var s=d.getElementById('pz-prehide'),t,i,k,j;if(!s)return;t=s.textContent;i=t.indexOf('{');if(i<1)return;k=','+t.slice(0,i)+',';for(j=0;j<p.length;j++)while(k.indexOf(','+p[j]+',')>=0)k=k.replace(','+p[j]+',',',');k=k.slice(1,-1);if(k.trim())s.textContent=k+t.slice(i);else s.parentNode.removeChild(s)}g=function(k){var v=d.cookie.match(new RegExp('\\b'+k+'=([^;]+)'));if(v)return v[1];try{l=w.localStorage;v=l&&l.getItem(k+'.exp');if(l&&(v==null||+v>Date.now()))return l.getItem(k)||''}catch(x){}return ''};F=function(k){return /(?:^|&)off=1(?:&|$)/.test(decodeURIComponent(g(k)))};try{if(d.readyState!='loading'||PerformanceObserver.supportedEntryTypes.indexOf('paint')==-1||performance.getEntriesByType('paint').length||w._S_T_EA_PENDING||F('stat_track_off')||F('stat_track_u_id'))return;if(w._S_T_EA||w._S_T_SSR||w._S_T_LP||d.prerendering||/[?&#](?:_S_T|personyze|_pz_lp)=/.test(location.href)||w.sessionStorage&&sessionStorage.getItem('_S_T.preview')||localStorage.getItem(B)*1e3>Date.now()){if(localStorage.getItem(M)*1e3>Date.now())H();return}}catch(x){return}if(w._S_T_HOLD&&!w._S_T_HOLD.e)return;H();try{l=w.localStorage||null}catch(x){l=null}q=l?l.getItem('stat_track_sessions')||'':(d.cookie.match(/\bstat_track_sessions=([^;]+)/)||[])[1]||'';o=screen;v=innerWidth>innerHeight&&navigator.vendor=='Apple Computer, Inc.'&&(/\biPhone\b|\biPad\b/.test(navigator.userAgent)||navigator.maxTouchPoints>1);h=0;for(i=0,f=8;i<d.title.length;i++){if(i==4)f=7;u=(d.title.charCodeAt(i)^i)&255;s=h&(255<<(32-f));h^=s;h=(h<<f)^(s>>(32-f))^u}n=(Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,20);u=new Date;f=w._S_T_FP;f=typeof f=='string'&&f.length<=64&&/^(?:\/[\w-]+){1,4}$/.test(f)?location.host+f:'count.personyze.com';u='//'+f+'/stat-track-log-visit.js.php?ea=1&sr=${id}&n='+n+'&tm='+(Math.floor(u.getTime()/1e3)-u.getTimezoneOffset()*60)+'&ur='+E(location.href)+'&rf='+E(d.referrer)+'&sc='+(v?o.height+'x'+o.width:o.width+'x'+o.height)+'x'+o.colorDepth+'&th='+h+'&pl='+E(navigator.platform)+'&u='+E(g('stat_track_u_id'))+'&s='+E(g('_stat_track_s_id'))+'&sp='+E(q)+(w._S_T_PROXY_BUFFER_KEY?'&dg='+E(w._S_T_PROXY_BUFFER_KEY):'');try{L=d.documentElement.lang;L=typeof L=='string'&&/^\s*([a-z]{2})(?:[-_][a-z0-9]{1,8})*\s*$/i.exec(L);if(L)u+='&hl='+L[1].toLowerCase()}catch(x){}P=w._S_T_EA_PENDING={n:n,at:Date.now(),done:0,p:p};f=function(e){var a=w._S_T_EA;if(P.done)return;P.done=1;if(!a||a.n!=n){a=w._S_T_EA={v:1,n:n,off:1,err:e};R();w._S_T&&w._S_T.ea_take&&w._S_T.ea_take(a)}else if(a.off)R()};setTimeout(function(){f(2)},2e4);s=d.createElement('script');s.async=true;s.setAttribute('fetchpriority','high');s.onload=function(){f(0)};s.onerror=function(){f(1)};try{s.src=u;(d.head||d.documentElement).appendChild(s)}catch(x){f(1)}})(window,document,(window._S_T_HOLD&&window._S_T_HOLD.p||[]),encodeURIComponent)`;

	const prehideTimeout = `setTimeout(function(){var e=document.getElementById('pz-prehide');e&&e.parentNode.removeChild(e)},3000)`;

	const setup = `window._S_T || function(s){s.async=true;s.src='https://counter.personyze.com/stat-track-lib.js';s.onload=function(){_S_T.async=true;_S_T.setup(${id},${JSON.stringify(domains)})};(document.head||document.documentElement).appendChild(s)}(document.createElement('script'));`;

	return (
		<>
			<link rel="preconnect" href="https://counter2.personyze.com" />
			<link rel="preconnect" href="https://count.personyze.com" />
			<link rel="preconnect" href="https://counter.personyze.com" />
			<link rel="preload" as="script" href="https://counter.personyze.com/stat-track-lib.js" />
			{/* eslint-disable-next-line @next/next/no-sync-scripts -- must run before first paint */}
			<script id="personyze-hold" src={`https://counter2.personyze.com/js/${id}/default/hold-0.js`} />
			<script id="personyze-early-access" dangerouslySetInnerHTML={{ __html: earlyAccess }} />
			<script id="personyze-prehide" dangerouslySetInnerHTML={{ __html: prehideTimeout }} />
			<script id="personyze-setup" dangerouslySetInnerHTML={{ __html: setup }} />
		</>
	);
}

export default PersonyzeHead;

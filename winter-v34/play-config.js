// This query is set by an explicit debug build only; the release WebView cannot navigate to it.
export const trialToolsEnabled=new URLSearchParams(location.search).get('developer')==='1';

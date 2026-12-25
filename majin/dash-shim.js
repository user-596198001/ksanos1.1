/* Answers the dashboard's /status polling from the simulator in the parent page. */
(function(){var f=window.fetch;window.fetch=function(u,o){if(String(u).indexOf("/status")>-1){var s=parent.__majinStatus?parent.__majinStatus():{};return Promise.resolve(new Response(JSON.stringify(s),{headers:{"Content-Type":"application/json"}}))}return f.apply(this,arguments)}})();

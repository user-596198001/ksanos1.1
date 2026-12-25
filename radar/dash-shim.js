/* Answers the radar dashboard's /data polling from the simulated bench in the parent page. */
(function(){var f=window.fetch;window.fetch=function(u,o){if(String(u).indexOf("/data")>-1){var s=parent.__radarData?parent.__radarData():{};return Promise.resolve(new Response(JSON.stringify(s),{headers:{"Content-Type":"application/json"}}))}return f.apply(this,arguments)}})();

<?php

return [

    /*
    | Where the static website is served (Vercel). Pages, canonical links and
    | share cards in the export point here; CORS lets only this origin post
    | the forms.
    */
    'url' => rtrim((string) env('SITE_URL', ''), '/'),

    /*
    | Where this Laravel app is reachable from the internet. The exported
    | contact and careers forms post to its /api/public endpoints.
    */
    'backend_url' => rtrim((string) env('BACKEND_URL', ''), '/'),

    /*
    | Re-publish automatically this many minutes after the last content
    | change, so a burst of edits becomes one deploy. 0 turns it off.
    */
    'auto_publish_after' => (int) env('SITE_AUTO_PUBLISH_MINUTES', 2),

];

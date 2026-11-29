/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7e5eb42b'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "344622b8ae0571fde66880a6e5be112f"
  }, {
    "url": "pwa-512x512.png",
    "revision": "75e9670ab15e74003982ddbf8d694136"
  }, {
    "url": "pwa-192x192.png",
    "revision": "0b2aa323b1f5c002811fbf9a105bc7e7"
  }, {
    "url": "index.html",
    "revision": "08cbc56dee882ed494d459669bac981e"
  }, {
    "url": "icon.svg",
    "revision": "abc019695535b596e62940ee32e3269d"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "685cf0bb074b974cd394cfc91e81991f"
  }, {
    "url": "src/assets/images/ludo_spider_emblem_1795989589333.jpg",
    "revision": "a2bf41626c44b4caabd13748b1bb3cc4"
  }, {
    "url": "src/assets/images/avatar_solar_sovereign_1795989591135.jpg",
    "revision": "09805c3af54de1794a26837e31be1e87"
  }, {
    "url": "src/assets/images/avatar_emerald_ranger_1795989590898.jpg",
    "revision": "36e951913b9bacdb372f1c134425a205"
  }, {
    "url": "src/assets/images/avatar_crimson_strategist_1795989589890.jpg",
    "revision": "314aa87d5527805cba7e41e2bdd633dd"
  }, {
    "url": "src/assets/images/avatar_cobalt_warden_1795989591805.jpg",
    "revision": "793ae0169087f7467066dd423150d2fa"
  }, {
    "url": "src/assets/images/arena_table_backdrop_1795989589664.jpg",
    "revision": "7fa43d866e929355625c3a527b7c60c3"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-700-normal-CV6qDkkj.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-700-normal-BCh_uG_5.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-600-normal-Y4VTTRme.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-600-normal-5YsyKbU1.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-400-normal-Cg2kxhWu.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-400-normal-B8TCSmUq.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-700-normal-BajbvANd.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-700-normal-8-d-IyIQ.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-600-normal-DQgPU_Cg.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-600-normal-B0WRRYJ1.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-400-normal-D127hM_v.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-400-normal-2ppkqaOR.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-700-normal-DqEcQeE5.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-700-normal-CfpNZvy6.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-600-normal-BR_Ojra4.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-400-normal-BDKaGhyp.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-vietnamese-500-normal-DNRqzVM1.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-ext-500-normal-ckzbgY84.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-ext-500-normal-Cut-4mMH.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-500-normal-CJOVTJB7.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-500-normal-BWZEU5yA.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-greek-500-normal-JpySY46c.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-greek-500-normal-D7SFKleX.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-cyrillic-500-normal-DmUKJPL_.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-cyrillic-500-normal-DJqRU3vO.woff",
    "revision": null
  }, {
    "url": "assets/index-aDCDZTAc.css",
    "revision": null
  }, {
    "url": "assets/index-CmgzYBc_.js",
    "revision": null
  }, {
    "url": "assets/cinzel-latin-ext-700-normal-CORa-yIv.woff",
    "revision": null
  }, {
    "url": "assets/cinzel-latin-ext-700-normal-C24KFjuG.woff2",
    "revision": null
  }, {
    "url": "assets/cinzel-latin-ext-600-normal-BY9Mq9iK.woff",
    "revision": null
  }, {
    "url": "assets/cinzel-latin-ext-600-normal-BEFdM_VE.woff2",
    "revision": null
  }, {
    "url": "assets/cinzel-latin-700-normal-Dkw14w9r.woff2",
    "revision": null
  }, {
    "url": "assets/cinzel-latin-700-normal-C-gK7hA8.woff",
    "revision": null
  }, {
    "url": "assets/cinzel-latin-600-normal-Dd5YO2UX.woff2",
    "revision": null
  }, {
    "url": "assets/cinzel-latin-600-normal-CH_LB4su.woff",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "685cf0bb074b974cd394cfc91e81991f"
  }, {
    "url": "icon.svg",
    "revision": "abc019695535b596e62940ee32e3269d"
  }, {
    "url": "pwa-192x192.png",
    "revision": "0b2aa323b1f5c002811fbf9a105bc7e7"
  }, {
    "url": "pwa-512x512.png",
    "revision": "75e9670ab15e74003982ddbf8d694136"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "344622b8ae0571fde66880a6e5be112f"
  }, {
    "url": "manifest.webmanifest",
    "revision": "f12b979abc482f3427b74d21e3dde5f1"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));

}));

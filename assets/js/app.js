(function () {
  function debugLog(hypothesisId, location, message, data) {
    // #region agent log
    fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        runId: "post-fix",
        hypothesisId: hypothesisId,
        location: location,
        message: message,
        data: data,
        timestamp: Date.now()
      })
    }).catch(function () {});
    // #endregion
  }

  // 简单的弹窗控制（供结果页复用）
  function showOtherRepairModal() {
    var modal = document.getElementById("otherRepairModal");
    if (modal) {
      modal.style.display = "flex";
    }
  }
  function hideOtherRepairModal() {
    var modal = document.getElementById("otherRepairModal");
    if (modal) {
      modal.style.display = "none";
    }
  }

  function getCodeFromUrl() {
    var params = new URLSearchParams(window.location.search);
    return (params.get("ymCode") || "").trim();
  }

  function formatDateTime(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    var h = String(date.getHours()).padStart(2, "0");
    var mm = String(date.getMinutes()).padStart(2, "0");
    var s = String(date.getSeconds()).padStart(2, "0");
    return y + "-" + m + "-" + d + " " + h + ":" + mm + ":" + s;
  }

  function handleLoginPage() {
    function getTextActualWidth(node) {
      if (!node || !node.firstChild) {
        return 0;
      }
      var range = document.createRange();
      range.selectNodeContents(node);
      var rect = range.getBoundingClientRect();
      return Math.round(rect.width);
    }

    var form = document.getElementById("query-form");
    var input = document.getElementById("ym-code");
    var hasBrand = !!document.querySelector(".ds-brand");
    var hasAnyImage = document.querySelectorAll("img").length > 0;
    var visualStrip = document.querySelector(".visual-strip");
    var stripImages = visualStrip ? visualStrip.querySelectorAll("img") : [];
    var firstStripSrc = stripImages.length > 0 ? stripImages[0].getAttribute("src") : "";
    var stripSrcList = [];
    var titleH1 = document.querySelector(".hero-title h1");
    var titleH2 = document.querySelector(".hero-title h2");
    var queryTip = document.querySelector(".query-tip");
    var placeholderStyle = input ? window.getComputedStyle(input, "::placeholder") : null;
    var loginTopBanner = document.querySelector(".page-login .top-banner");
    var loginTopBannerImg = document.querySelector(".page-login .top-banner-image");
    var allImageNodes = document.querySelectorAll("img");
    var imageSrcList = [];
    var i;
    for (i = 0; i < stripImages.length; i += 1) {
      stripSrcList.push(stripImages[i].getAttribute("src") || "");
    }
    for (i = 0; i < allImageNodes.length; i += 1) {
      imageSrcList.push(allImageNodes[i].getAttribute("src") || "");
    }
    debugLog("H1", "assets/js/app.js:handleLoginPage", "login-page-dom-check", {
      page: "login",
      hasForm: !!form,
      hasInput: !!input,
      hasBrand: hasBrand,
      hasAnyImage: hasAnyImage
    });
    debugLog("H6", "assets/js/app.js:handleLoginPage", "visual-strip-assets-check", {
      stripImageCount: stripImages.length,
      firstStripSrc: firstStripSrc,
      stripSrcList: stripSrcList,
      stripClientWidth: visualStrip ? visualStrip.clientWidth : 0
    });
    debugLog("H7", "assets/js/app.js:handleLoginPage", "login-image-src-list", {
      imageCount: allImageNodes.length,
      imageSrcList: imageSrcList
    });
    debugLog("H9", "assets/js/app.js:handleLoginPage", "hero-title-width-check", {
      hasH1: !!titleH1,
      hasH2: !!titleH2,
      h1ClientWidth: titleH1 ? titleH1.clientWidth : 0,
      h2ClientWidth: titleH2 ? titleH2.clientWidth : 0,
      widthDelta: titleH1 && titleH2 ? Math.abs(titleH1.clientWidth - titleH2.clientWidth) : -1
    });
    debugLog("H10", "assets/js/app.js:handleLoginPage", "hero-title-text-actual-width-check", {
      h1TextActualWidth: getTextActualWidth(titleH1),
      h2TextActualWidth: getTextActualWidth(titleH2),
      actualWidthDelta: titleH1 && titleH2 ? Math.abs(getTextActualWidth(titleH1) - getTextActualWidth(titleH2)) : -1
    });
    debugLog("H12", "assets/js/app.js:handleLoginPage", "query-tip-font-check", {
      hasQueryTip: !!queryTip,
      queryTipFontSize: queryTip ? window.getComputedStyle(queryTip).fontSize : "",
      queryTipFontFamily: queryTip ? window.getComputedStyle(queryTip).fontFamily : ""
    });
    debugLog("H13", "assets/js/app.js:handleLoginPage", "input-placeholder-font-check", {
      inputFontSize: input ? window.getComputedStyle(input).fontSize : "",
      inputFontFamily: input ? window.getComputedStyle(input).fontFamily : "",
      placeholderFontSize: placeholderStyle ? placeholderStyle.fontSize : "",
      placeholderFontFamily: placeholderStyle ? placeholderStyle.fontFamily : ""
    });
    debugLog("H15", "assets/js/app.js:handleLoginPage", "top-banner-size-check-login", {
      bannerClientWidth: loginTopBanner ? loginTopBanner.clientWidth : 0,
      imageClientWidth: loginTopBannerImg ? loginTopBannerImg.clientWidth : 0
    });
    if (!form || !input) {
      return;
    }

    debugLog("H2", "assets/js/app.js:handleLoginPage", "login-page-layout-snapshot", {
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      bodyClass: document.body.className
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var code = input.value.trim();
      debugLog("H3", "assets/js/app.js:submit", "login-submit-attempt", {
        codeLength: code.length
      });
      if (!code) {
        input.focus();
        alert("请输入义码后再查询。");
        debugLog("H3", "assets/js/app.js:submit", "login-submit-empty-code", {
          blocked: true
        });
        return;
      }
      // 仅允许一个合法编码通过（可在 assets/js/config.js 配置）
      var allowed = (window && window.ALLOWED_YM_CODE) ? String(window.ALLOWED_YM_CODE).trim() : "";
      if (allowed && code !== allowed) {
        alert("义齿编号不正确，请确认后再试。");
        debugLog("H3", "assets/js/app.js:submit", "login-submit-invalid-code", {
          blocked: true,
          allowedConfigured: !!allowed
        });
        return;
      }
      var nextUrl = "./result.html?ymCode=" + encodeURIComponent(code);
      debugLog("H4", "assets/js/app.js:submit", "login-redirect", { nextUrl: nextUrl });
      window.location.href = nextUrl;
    });
  }

  function handleResultPage() {
    var codeNode = document.getElementById("result-ym-code");
    var timeNode = document.getElementById("query-time");
    var resultImages = document.querySelectorAll(".page-result img");
    var resultTopBanner = document.querySelector(".page-result .legacy-banner");
    var resultTopBannerImg = document.querySelector(".page-result .legacy-banner-image");
    var resultMainCard = document.querySelector(".page-result .legacy-intro .legacy-card .legacy-card-image");
    var resultMainCardImg = resultMainCard ? resultMainCard.querySelector("img") : null;
    var resultMainCardStyle = resultMainCard ? window.getComputedStyle(resultMainCard) : null;
    var resultMainTitle = document.querySelector(".page-result .legacy-card-title");
    var resultMainTitleLink = resultMainTitle ? resultMainTitle.closest("a") : null;
    var resultSecondCard = document.querySelector(".page-result .legacy-intro .legacy-card:nth-of-type(2)");
    var resultSecondCardImage = resultSecondCard ? resultSecondCard.querySelector(".legacy-card-image") : null;
    var resultSecondCardTitle = resultSecondCard ? resultSecondCard.querySelector(".legacy-card-title") : null;
    var resultSplitItems = resultSecondCard ? resultSecondCard.querySelectorAll(".legacy-card-split-item") : [];
    var resultSplitContainer = resultSecondCard ? resultSecondCard.querySelector(".legacy-card-split") : null;
    var resultPairImages = resultSecondCard ? resultSecondCard.querySelectorAll(".legacy-card-pair-img") : [];
    var splitLinkA = document.querySelector(".page-result .legacy-card-split a[data-split='cadcam']");
    var splitItemA = document.querySelector(".page-result .legacy-card-split-item[data-split='cadcam']");
    var splitItemB = (function () {
      var items = document.querySelectorAll(".page-result .legacy-card-split .legacy-card-split-item");
      return items && items.length > 1 ? items[1] : null;
    })();
    var splitLinkOther = document.querySelector(".page-result .legacy-card-split a[data-split='other']");
    var resultImageSrcList = [];
    var j;
    for (j = 0; j < resultImages.length; j += 1) {
      resultImageSrcList.push(resultImages[j].getAttribute("src") || "");
    }
    debugLog("H5", "assets/js/app.js:handleResultPage", "result-page-dom-check", {
      hasCodeNode: !!codeNode,
      hasTimeNode: !!timeNode
    });
    debugLog("H14", "assets/js/app.js:handleResultPage", "result-page-image-check", {
      resultImageCount: resultImages.length,
      resultImageSrcList: resultImageSrcList,
      href: window.location.href
    });
    debugLog("H16", "assets/js/app.js:handleResultPage", "top-banner-size-check-result", {
      bannerClientWidth: resultTopBanner ? resultTopBanner.clientWidth : 0,
      imageClientWidth: resultTopBannerImg ? resultTopBannerImg.clientWidth : 0
    });
    debugLog("H17", "assets/js/app.js:handleResultPage", "result-main-card-image-check", {
      hasMainCard: !!resultMainCard,
      hasMainCardImg: !!resultMainCardImg,
      mainCardText: resultMainCard ? (resultMainCard.textContent || "").trim() : "",
      mainCardImgSrc: resultMainCardImg ? (resultMainCardImg.getAttribute("src") || "") : "",
      mainCardImgNaturalWidth: resultMainCardImg ? resultMainCardImg.naturalWidth : 0,
      mainCardImgNaturalHeight: resultMainCardImg ? resultMainCardImg.naturalHeight : 0
    });
    debugLog("H18", "assets/js/app.js:handleResultPage", "result-main-card-border-check", {
      borderStyle: resultMainCardStyle ? resultMainCardStyle.borderStyle : "",
      borderWidth: resultMainCardStyle ? resultMainCardStyle.borderWidth : "",
      borderColor: resultMainCardStyle ? resultMainCardStyle.borderColor : ""
    });
    debugLog("H19", "assets/js/app.js:handleResultPage", "result-main-card-background-check", {
      backgroundColor: resultMainCardStyle ? resultMainCardStyle.backgroundColor : ""
    });
    debugLog("H20", "assets/js/app.js:handleResultPage", "result-main-title-link-check", {
      titleText: resultMainTitle ? (resultMainTitle.textContent || "").trim() : "",
      hasTitleLink: !!resultMainTitleLink,
      titleLinkHref: resultMainTitleLink ? (resultMainTitleLink.getAttribute("href") || "") : ""
    });
    debugLog("H21", "assets/js/app.js:handleResultPage", "result-second-card-layout-check", {
      hasSecondCard: !!resultSecondCard,
      secondCardImageText: resultSecondCardImage ? (resultSecondCardImage.textContent || "").trim() : "",
      secondCardTitleText: resultSecondCardTitle ? (resultSecondCardTitle.textContent || "").trim() : "",
      secondCardWidth: resultSecondCard ? resultSecondCard.clientWidth : 0,
      secondCardImageHeight: resultSecondCardImage ? resultSecondCardImage.clientHeight : 0
    });
    debugLog("H22", "assets/js/app.js:handleResultPage", "result-second-card-split-check", {
      splitCount: resultSplitItems.length,
      splitTextA: resultSplitItems[0] ? (resultSplitItems[0].textContent || "").trim() : "",
      splitTextB: resultSplitItems[1] ? (resultSplitItems[1].textContent || "").trim() : "",
      splitWidthA: resultSplitItems[0] ? resultSplitItems[0].clientWidth : 0,
      splitWidthB: resultSplitItems[1] ? resultSplitItems[1].clientWidth : 0
    });
    debugLog("H23", "assets/js/app.js:handleResultPage", "result-second-card-images-check", {
      pairCount: resultPairImages.length,
      pairSrcA: resultPairImages[0] ? (resultPairImages[0].getAttribute("src") || "") : "",
      pairSrcB: resultPairImages[1] ? (resultPairImages[1].getAttribute("src") || "") : "",
      secondCardBg: resultSecondCardImage ? window.getComputedStyle(resultSecondCardImage).backgroundColor : ""
    });
    debugLog("H24", "assets/js/app.js:handleResultPage", "cadcam-link-check", {
      hasSplitItemA: !!splitItemA,
      hasSplitLinkA: !!splitLinkA,
      splitLinkAHref: splitLinkA ? (splitLinkA.getAttribute("href") || "") : ""
    });
    if (resultSplitContainer) {
      // #region agent log
      fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          runId: "post-fix",
          hypothesisId: "DBG1",
          location: "assets/js/app.js:resultSplitContainer-bind",
          message: "bound-resultSplitContainer",
          data: { hasContainer: !!resultSplitContainer, splitItemCount: resultSplitItems ? resultSplitItems.length : -1 },
          timestamp: Date.now()
        })
      }).catch(function () {});
      // #endregion

      resultSplitContainer.addEventListener("click", function (ev) {
        // #region agent log
        fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            runId: "post-fix",
            hypothesisId: "HYP1",
            location: "assets/js/app.js:splitClick:entry",
            message: "split-container-click-capture",
            data: {},
            timestamp: Date.now()
          })
        }).catch(function () {});
        // #endregion
        var item = ev.target && ev.target.closest ? ev.target.closest(".legacy-card-split-item") : null;
        if (!item) {
          // #region agent log
          fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              runId: "post-fix",
              hypothesisId: "DBG2",
              location: "assets/js/app.js:splitClick",
              message: "no-item-detected",
              data: {},
              timestamp: Date.now()
            })
          }).catch(function () {});
          // #endregion
          return;
        }
        var splitType = item.getAttribute("data-split");
        var linkProbe = item.closest ? item.closest("a") : null;
        var hrefProbe = linkProbe ? linkProbe.getAttribute("href") : "";
        // #region agent log
        fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            runId: "post-fix",
            hypothesisId: "DBG3",
            location: "assets/js/app.js:splitClick",
            message: "click-detected",
            data: { splitType: splitType, hasLink: !!linkProbe, href: hrefProbe },
            timestamp: Date.now()
          })
        }).catch(function () {});
        // #endregion
        // 右侧“其他修复产品认证”：只弹窗，不跳转
        if (splitType === "other") {
          ev.preventDefault();
          var linkOther = item.closest("a");
          if (linkOther) {
            // 阻止链接默认行为
            try { ev.stopPropagation(); } catch (e) {}
          }
          // #region agent log
          fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              runId: "post-fix",
              hypothesisId: "DBG4",
              location: "assets/js/app.js:splitClick",
              message: "other-prevented-and-alerting",
              data: {},
              timestamp: Date.now()
            })
          }).catch(function () {});
          // #endregion
          showOtherRepairModal();
          // #region agent log
          fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              runId: "post-fix",
              hypothesisId: "HYP2",
              location: "assets/js/app.js:splitClick:modal",
              message: "modal-opened-on-other",
              data: { hrefProbe: hrefProbe },
              timestamp: Date.now()
            })
          }).catch(function () {});
          // #endregion
          debugLog("H26", "assets/js/app.js:otherClick", "other-click-alert-shown", {});
          return;
        }
        // 左侧“全瓷CADCAM修复产品认证”：正常跳转
        var link = item.closest("a");
        var href = link ? link.getAttribute("href") : "./cadcam.html";
        var code = getCodeFromUrl();
        if (code) {
          href = href.split("?")[0] + "?ymCode=" + encodeURIComponent(code);
        }
        // #region agent log
        fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            runId: "post-fix",
            hypothesisId: "DBG5",
            location: "assets/js/app.js:splitClick",
            message: "navigate-cadcam-about-to",
            data: { href: href },
            timestamp: Date.now()
          })
        }).catch(function () {});
        // #endregion
        debugLog("H25", "assets/js/app.js:splitClick", "navigate-cadcam", { href: href });
        window.location.href = href;
      });
    }
    // 保险处理：直接在“其他修复产品认证”链接上也绑定一次，确保阻止默认行为并弹窗
    if (splitLinkOther) {
      splitLinkOther.addEventListener("click", function (ev) {
        ev.preventDefault();
        try { ev.stopPropagation(); } catch (e) {}
        showOtherRepairModal();
        // #region agent log
        fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            runId: "post-fix",
            hypothesisId: "HYP3",
            location: "assets/js/app.js:directOtherLink",
            message: "direct-other-link-modal-opened",
            data: {},
            timestamp: Date.now()
          })
        }).catch(function () {});
        // #endregion
        debugLog("H26", "assets/js/app.js:otherClick", "other-click-alert-shown-direct", {});
      }, true);
    }

    // 绑定确定按钮与遮罩点击关闭
    (function bindModalClose() {
      var confirmBtn = document.getElementById("otherRepairConfirmBtn");
      if (confirmBtn) {
        confirmBtn.addEventListener("click", function () {
          hideOtherRepairModal();
          // #region agent log
          fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              runId: "post-fix",
              hypothesisId: "HYP4",
              location: "assets/js/app.js:modalConfirm",
              message: "modal-confirm-closed",
              data: { href: window.location.href },
              timestamp: Date.now()
            })
          }).catch(function () {});
          // #endregion
        });
      }
      var overlay = document.getElementById("otherRepairModal");
      if (overlay) {
        overlay.addEventListener("click", function (e) {
          if (e.target === overlay) {
            hideOtherRepairModal();
            // #region agent log
            fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                runId: "post-fix",
                hypothesisId: "HYP4",
                location: "assets/js/app.js:modalMask",
                message: "modal-overlay-closed",
                data: { href: window.location.href },
                timestamp: Date.now()
              })
            }).catch(function () {});
            // #endregion
          }
        });
      }
    })();

    // 全局捕获：记录任意可点元素的最近链接与文本，排查意外跳转
    document.addEventListener("click", function (ev) {
      var target = ev.target;
      var link = target && target.closest ? target.closest("a") : null;
      var txt = (target && (target.textContent || "")).trim();
      var href = link ? (link.getAttribute("href") || "") : "";
      // #region agent log
      fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          runId: "post-fix",
          hypothesisId: "HYP5",
          location: "assets/js/app.js:globalClick",
          message: "global-click-captured",
          data: { txt: txt.slice(0, 30), href: href },
          timestamp: Date.now()
        })
      }).catch(function () {});
      // #endregion
    }, true);
    debugLog("H25", "assets/js/app.js:handleResultPage", "cadcam-click-binding", {
      bound: !!resultSplitContainer
    });
    if (!codeNode || !timeNode) {
      return;
    }

    var code = getCodeFromUrl();
    codeNode.textContent = code || "YM-TEMPLATE-DEFAULT";
    timeNode.textContent = formatDateTime(new Date());
  }

  debugLog("H2", "assets/js/app.js:init", "page-init", {
    href: window.location.href,
    bodyClass: document.body ? document.body.className : ""
  });
  debugLog("H11", "assets/js/app.js:init", "background-color-check", {
    bodyBackgroundColor: document.body ? window.getComputedStyle(document.body).backgroundColor : ""
  });
  handleLoginPage();
  handleResultPage();

  // 在 CADCAM 页面动态渲染义齿编号
  (function handleCadcamPage() {
    var cadcamCodeNode = document.getElementById("cadcam-ym-code");
    if (!cadcamCodeNode) {
      return;
    }
    var code = getCodeFromUrl();
    cadcamCodeNode.textContent = code || "";
    // #region agent log
    fetch("http://127.0.0.1:7247/ingest/6dc07276-2097-4dbd-af75-0f9d46bcea4d", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        runId: "post-fix",
        hypothesisId: "CAD1",
        location: "assets/js/app.js:handleCadcamPage",
        message: "cadcam-code-render",
        data: { code: code },
        timestamp: Date.now()
      })
    }).catch(function () {});
    // #endregion
  })();
})();

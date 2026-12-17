// Site behaviour: the phone menu button and dropdown menus, the contact form, and a gentle fade-in on scroll.
(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var menuButtons = Array.prototype.slice.call(document.querySelectorAll(".has-menu > .nav-link"));

  function closeMenus(except) {
    menuButtons.forEach(function (b) {
      if (b !== except) b.setAttribute("aria-expanded", "false");
    });
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      if (!open) closeMenus();
    });
  }

  menuButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var open = button.getAttribute("aria-expanded") === "true";
      closeMenus(button);
      button.setAttribute("aria-expanded", String(!open));
    });
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".has-menu")) closeMenus();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    closeMenus();
    if (header.classList.contains("nav-open")) {
      header.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }
  });

  // Contact form (same fields as Jen's own appointments form).
  // "compose" mode (the default): Send writes the visitor's note for them and opens their own
  // email app with it filled in, so nothing passes through a third party.
  // "endpoint" mode (when site.formEndpoint is set): Send delivers the note to that form service.
  var form = document.querySelector("form[data-note-form]");
  if (form) {
    var mode = form.getAttribute("data-note-form");
    var error = form.querySelector(".form-error");

    function fail(message, field) {
      error.textContent = message;
      error.hidden = false;
      if (field) field.focus();
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var f = form.elements;
      var first = f.fname.value.trim();
      var last = f.lname.value.trim();
      var email = f.email.value.trim();
      var phone = f.phone.value.trim();
      var heard = f.heard.value.trim();
      var message = f.message.value.trim();
      var methodBoxes = form.querySelectorAll('input[name="contact-method"]');
      var methods = Array.prototype.filter.call(methodBoxes, function (b) { return b.checked; }).map(function (b) { return b.value; });

      if (!first) return fail("Please add your first name.", f.fname);
      if (!last) return fail("Please add your last name.", f.lname);
      if (!/^\S+@\S+\.\S+$/.test(email)) return fail("Please add your email address.", f.email);
      if (phone.replace(/\D/g, "").length < 7) return fail("Please add your phone number.", f.phone);
      if (!methods.length) return fail("Please choose at least one way for me to contact you.", methodBoxes[0]);
      if (!heard) return fail("Please let me know how you heard about the practice.", f.heard);
      if (!f.insurance.checked) return fail("Please tick Yes under the insurance disclaimer.", f.insurance);
      if (!message) return fail("Please add a short message.", f.message);
      error.hidden = true;

      if (mode === "endpoint") {
        fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
          .then(function (r) {
            if (!r.ok) throw new Error("send failed");
            form.querySelector(".form-done").hidden = false;
            form.querySelector("button[type=submit]").hidden = true;
          })
          .catch(function () { fail("Sorry, that didn't send. Please call, text or email instead."); });
        return;
      }

      var note = [
        "Hi Jen, I'd like to set up a free 15-minute consult.",
        ["Name: " + first + " " + last, "Email: " + email, "Phone: " + phone, "Preferred method of contact: " + methods.join(", "), "How I heard about you: " + heard].join("\n"),
        "Message:\n" + message,
        "I understand that you are not in-network with insurance providers."
      ].join("\n\n");

      var result = form.querySelector(".form-result");
      result.querySelector("textarea").value = note;
      result.hidden = false;

      var link = document.createElement("a");
      link.href = "mailto:" + form.getAttribute("data-email") + "?subject=" + encodeURIComponent("Free consult request") + "&body=" + encodeURIComponent(note);
      link.click();
    });

    var copy = form.querySelector("[data-copy]");
    if (copy) {
      copy.addEventListener("click", function () {
        var box = form.querySelector(".form-result textarea");
        var done = function () { copy.textContent = "Copied"; };
        if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(done, function () { box.select(); });
        else { box.select(); document.execCommand("copy"); done(); }
      });
    }
  }

  // Gentle fade-in for sections further down the page. Anything already on screen
  // when the page loads is left alone, and people who ask for reduced motion get none.
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var targets = document.querySelectorAll(".section-head, .cards > *, .band, .split > *, .points > li, .steps > li, .posts > *, .link-grid, .checks, .timeline > li, .cta .wrap, .section-foot");
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        watcher.unobserve(el);
        el.classList.add("is-in");
        setTimeout(function () {
          el.classList.remove("reveal", "is-in");
          el.style.removeProperty("--reveal-delay");
        }, 1200);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    Array.prototype.forEach.call(targets, function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      var order = Array.prototype.indexOf.call(el.parentNode.children, el);
      if (el.matches(".cards > *, .points > li, .steps > li, .posts > *")) el.style.setProperty("--reveal-delay", (order % 5) * 0.08 + "s");
      el.classList.add("reveal");
      watcher.observe(el);
    });
  }
})();

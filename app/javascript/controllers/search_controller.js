import { Controller } from "@hotwired/stimulus"
import { Turbo } from "@hotwired/turbo-rails"

export default class extends Controller {
  static targets = ["input"]

  connect() {
    this.debounceSearch = this.debounce(this.performSearch.bind(this), 1250);
  }

  search(event) {
    const isEnter = event.type === "keydown" && event.key === "Enter";
    if (isEnter) {
      event.preventDefault();
      this.performSearch(true);
    } else if (event.type === "input") {
      this.debounceSearch(false);
    }
  }

  clear() {
    this.inputTarget.value = "";
    const url = new URL(window.location);
    url.searchParams.delete("search");
    url.searchParams.delete("confirmed_search");
    fetch(url.toString(), {
      headers: { Accept: "text/vnd.turbo-stream.html" }
    })
      .then(response => response.text())
      .then(html => Turbo.renderStreamMessage(html));
  }

  performSearch(confirmed = false) {
    const searchValue = this.inputTarget.value.trim();
    const url = new URL(window.location);
    if (searchValue) {
      url.searchParams.set("search", searchValue);
      if (confirmed) {
        url.searchParams.set("confirmed_search", "true");
      } else {
        url.searchParams.delete("confirmed_search");
      }
    } else {
      url.searchParams.delete("search");
      url.searchParams.delete("confirmed_search");
    }

    fetch(url.toString(), {
      headers: { Accept: "text/vnd.turbo-stream.html" }
    })
      .then(response => response.text())
      .then(html => Turbo.renderStreamMessage(html));
  }

  debounce(func, wait) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }
}
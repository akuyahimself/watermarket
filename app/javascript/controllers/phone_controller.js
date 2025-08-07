import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["modal", "content"]

  connect() {
    console.log("🛠️ Phone controller connected")
    const isOpened = sessionStorage.getItem("phoneModalOpened") === "true";
    const isRecent = this.isRecentSubmission();
    if (!isOpened && !isRecent) {
      this.hideImmediately();
    }

    document.addEventListener("turbo:load", this.handleTurboLoad.bind(this));
  }

  disconnect() {
    document.removeEventListener("turbo:load", this.handleTurboLoad.bind(this));
  }

  handleTurboLoad() {
    console.log("📞 Handling turbo:load event")
    const isRecent = this.isRecentSubmission();
    if (!isRecent) {
      console.log("📞 Clearing modal state on navigation")
      sessionStorage.removeItem("phoneModalOpened");
      sessionStorage.removeItem("phoneModalSubmissionTime");
      this.hideImmediately();
    }
  }

  toggle() {
    console.log("📞 Toggling phone modal")
    if (this.modalTarget.classList.contains("hidden")) {
      this.show();
    } else {
      this.hide();
    }
  }

  show() {
    console.log("📞 Showing modal")
    this.modalTarget.classList.remove("hidden")
    this.modalTarget.offsetHeight
    requestAnimationFrame(() => {
      this.modalTarget.classList.add("show")
    })
    sessionStorage.setItem("phoneModalOpened", "true");
    sessionStorage.setItem("phoneModalSubmissionTime", Date.now().toString());
  }

  hide() {
    console.log("📞 Hiding modal")
    this.modalTarget.classList.remove("show")
    setTimeout(() => {
      this.modalTarget.classList.add("hidden")
    }, 300)
    sessionStorage.removeItem("phoneModalOpened");
    sessionStorage.removeItem("phoneModalSubmissionTime");
  }

  hideImmediately() {
    console.log("📞 Hiding modal immediately")
    this.modalTarget.classList.remove("show")
    this.modalTarget.classList.add("hidden")
    sessionStorage.removeItem("phoneModalOpened");
    sessionStorage.removeItem("phoneModalSubmissionTime");
  }

  closeOnOutsideClick(event) {
    if (event.target === this.modalTarget) {
      console.log("📞 Closing phone modal due to outside click")
      this.hide();
    }
  }

  isRecentSubmission() {
    const submissionTime = sessionStorage.getItem("phoneModalSubmissionTime");
    if (!submissionTime) return false;
    const timeSinceSubmission = Date.now() - parseInt(submissionTime);
    const maxDisplayTime = 5000;
    return timeSinceSubmission < maxDisplayTime;
  }
}
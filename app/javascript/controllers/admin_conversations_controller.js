import { Controller } from "@hotwired/stimulus"
import { subscribeToAdminConversations } from "channels/support_conversation"

export default class extends Controller {
  static values = { subscribeUrl: String }

  connect() {
    console.log("🛠️ AdminConversationsController connected")
    subscribeToAdminConversations()
  }
}
// app/javascript/channels/call_requests_controller.js
import { Controller } from "@hotwired/stimulus"
import consumer from "channels/consumer"

export default class extends Controller {
  connect() {
    console.log("🛠️ CallRequests controller connected")
    
    this.subscription = consumer.subscriptions.create(
      "CallRequestsChannel",
      {
        initialized() {
          console.log("🛠️ Initializing CallRequests subscription")
        },

        connected() {
          console.log("✅ Connected to CallRequestsChannel")
        },

        disconnected() {
          console.log("❌ Disconnected from CallRequestsChannel")
        },

        rejected() {
          console.log("🚫 CallRequests subscription rejected")
        },

        received(data) {
          console.log("📩 Received call request data:", data)
          
          if (data.type === "call_request") {
            this.handleNewCallRequest(data.html)
          } else {
            console.log("⚠️ Unknown data type received:", data.type)
          }
        },

        handleNewCallRequest(html) {
          console.log("📝 Handling new call request")
          const container = document.getElementById("pending_call_requests")
          
          if (container) {
            if (container.tagName === "TBODY") {
              container.insertAdjacentHTML("afterbegin", html)
              console.log("✅ Call request appended to tbody")
            } else {
              const table = `
                <div class="overflow-x-auto">
                  <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                      <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone Number</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested At</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200" id="pending_call_requests">
                      ${html}
                    </tbody>
                  </table>
                </div>
              `
              container.outerHTML = table
              console.log("✅ Replaced empty state with table containing new call request")
            }
          } else {
            console.log("❌ Pending call requests container not found")
          }
        }
      }
    )
  }

  disconnect() {
    console.log("📤 Unsubscribing from CallRequestsChannel")
    this.subscription?.unsubscribe()
  }
}
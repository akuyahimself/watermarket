// app/javascript/channels/support_conversation_channel.js
import consumer from "channels/consumer"

const supportConversationChannels = {}

export function subscribeToConversation(conversationId) {
  console.log(`Attempting to subscribe to conversation ${conversationId}`)
  
  // Don't subscribe twice to the same conversation
  if (supportConversationChannels[conversationId]) {
    console.log(`Already subscribed to conversation ${conversationId}`)
    return supportConversationChannels[conversationId]
  }

  const subscription = consumer.subscriptions.create(
    { 
      channel: "SupportConversationChannel", 
      conversation_id: conversationId 
    },
    {
      connected() {
        console.log(`✅ Connected to conversation ${conversationId}`)
      },

      disconnected() {
        console.log(`❌ Disconnected from conversation ${conversationId}`)
      },

      rejected() {
        console.log(`🚫 Subscription rejected for conversation ${conversationId}`)
      },

      received(data) {
        console.log('📩 Received data:', data)
        
        // Handle the received message
        if (data.type === 'message') {
          this.handleNewMessage(data.html)
        } else if (data.type === 'unread_update') {
          this.handleUnreadUpdate(data.html, data.conversation_id)
        }
      },

      handleNewMessage(html) {
        console.log('📝 Handling new message')
        const messagesContainer = document.getElementById('messages')
        if (messagesContainer) {
          messagesContainer.insertAdjacentHTML('beforeend', html)
          // Scroll to bottom
          messagesContainer.scrollTop = messagesContainer.scrollHeight
          console.log('✅ Message added to DOM')
        } else {
          console.log('❌ Messages container not found')
        }
      },

      handleUnreadUpdate(html, conversationId) {
        console.log('🔔 Handling unread update for conversation', conversationId)
        const unreadElement = document.getElementById(`unread_count_${conversationId}`)
        if (unreadElement) {
          unreadElement.innerHTML = html
          console.log('✅ Unread count updated')
        } else {
          console.log('❌ Unread element not found')
        }
      }
    }
  )

  supportConversationChannels[conversationId] = subscription
  return subscription
}

export function unsubscribeFromConversation(conversationId) {
  const subscription = supportConversationChannels[conversationId]
  if (subscription) {
    subscription.unsubscribe()
    delete supportConversationChannels[conversationId]
    console.log(`📤 Unsubscribed from conversation ${conversationId}`)
  }
}
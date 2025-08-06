// app/javascript/channels/support_conversation_channel.js
import consumer from "channels/consumer" // Revert to original import

const supportConversationChannels = {}

export function subscribeToConversation(conversationId) {
  console.log(`Attempting to subscribe to conversation ${conversationId}`)
  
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
      initialized() {
        console.log(`🛠️ Initializing subscription for conversation ${conversationId}`)
      },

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
        
        if (data.type === 'message') {
          this.handleNewMessage(data.html)
        } else if (data.type === 'unread_update') {
          this.handleUnreadUpdate(data.html, data.conversation_id)
        } else if (data.type === 'preview_update') {
          console.log(`🖼️ Attempting to handle preview update for conversation ${data.conversation_id}`)
          this.handlePreviewUpdate(data.html, data.conversation_id)
        } else {
          console.log(`⚠️ Unknown data type received: ${data.type}`)
        }
      },

      handleNewMessage(html) {
        console.log('📝 Handling new message')
        const messagesContainer = document.getElementById('messages')
        if (messagesContainer) {
          messagesContainer.insertAdjacentHTML('beforeend', html)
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
      },

      handlePreviewUpdate(html, conversationId) {
        console.log('🖼️ Handling preview update for conversation', conversationId)
        const previewElement = document.getElementById(`conversation_${conversationId}_preview`)
        if (previewElement) {
          previewElement.outerHTML = html
          console.log('✅ Conversation preview updated')
        } else {
          console.log('❌ Conversation preview element not found for ID', `conversation_${conversationId}_preview`)
        }
      }
    }
  )

  supportConversationChannels[conversationId] = subscription
  console.log(`📌 Stored subscription for conversation ${conversationId}`)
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
import consumer from "channels/consumer"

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
        
        switch (data.type) {
          case 'message':
            this.handleNewMessage(data.html)
            break
          case 'unread_update':
            this.handleUnreadUpdate(data.html, data.conversation_id)
            break
          case 'preview_update':
            console.log(`🖼️ Attempting to handle preview update for conversation ${data.conversation_id}`)
            this.handlePreviewUpdate(data.html, data.conversation_id)
            break
          case 'clear_chat':
            console.log(`🧹 Handling clear chat for conversation ${data.conversation_id}`)
            this.handleClearChat(data.conversation_id)
            break
          default:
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
        console.log('� Bellamy Handling unread update for conversation', conversationId)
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
        const conversationsList = document.getElementById('admin_conversations') // Match ID from view
        if (previewElement) {
          previewElement.outerHTML = html
          console.log('✅ Conversation preview updated')
        } else if (conversationsList) {
          conversationsList.insertAdjacentHTML('afterbegin', html)
          console.log('✅ Conversation preview appended')
        } else {
          console.log('❌ Conversations list not found')
        }
      },

      handleClearChat(conversationId) {
        console.log('🧹 Clearing chat for conversation', conversationId)
        const previewElement = document.getElementById(`conversation_${conversationId}_preview`)
        if (previewElement) {
          previewElement.remove()
          console.log('✅ Conversation preview removed')
        }
        const messagesContainer = document.getElementById('messages')
        if (messagesContainer) {
          messagesContainer.innerHTML = ''
          console.log('✅ Messages container cleared')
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
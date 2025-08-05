# app/channels/support_conversation_channel.rb
class SupportConversationChannel < ApplicationCable::Channel
  def subscribed
    conversation = SupportConversation.find(params[:conversation_id])

    if current_user.admin? || conversation.user == current_user
      stream_from "support_conversation_#{conversation.id}"
    else
      reject
    end
  end

  def unsubscribed
    # Any cleanup needed when channel is unsubscribed
  end
end

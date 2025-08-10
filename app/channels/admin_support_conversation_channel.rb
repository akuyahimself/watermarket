class AdminSupportConversationsChannel < ApplicationCable::Channel
  def subscribed
    if current_user.admin?
      stream_from "admin_support_conversations"
    else
      reject
    end
  end

  def unsubscribed
    # Any cleanup needed when channel is unsubscribed
  end
end

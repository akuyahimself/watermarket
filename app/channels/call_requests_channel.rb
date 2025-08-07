# app/channels/call_requests_channel.rb
class CallRequestsChannel < ApplicationCable::Channel
  def subscribed
    if current_user.admin?
      stream_from "call_requests_admin"
    else
      reject
    end
  end

  def unsubscribed
    # No cleanup needed
  end
end

# app/models/support_message.rb
class SupportMessage < ApplicationRecord
  belongs_to :support_conversation
  belongs_to :user

  validates :content, presence: true

  scope :recent, -> { order(:created_at) }

  after_create :update_conversation_counters
  after_create :broadcast_message

  def admin_message?
    is_from_admin
  end

  private

  def update_conversation_counters
    conversation = support_conversation
    conversation.update_last_message_time!

    if is_from_admin?
      conversation.increment_user_unread!
    else
      conversation.increment_admin_unread!
    end
  end

  def broadcast_message
    # Broadcast new message
    ActionCable.server.broadcast(
      "support_conversation_#{support_conversation.id}",
      {
        type: "message",
        html: ApplicationController.render(
          partial: "support_messages/support_message",
          locals: { support_message: self }
        )
      }
    )

    # Broadcast unread count update
    ActionCable.server.broadcast(
      "support_conversation_#{support_conversation.id}",
      {
        type: "unread_update",
        html: ApplicationController.render(
          partial: "support_conversations/unread_count",
          locals: {
            conversation: support_conversation,
            is_admin: !is_from_admin
          }
        ),
        conversation_id: support_conversation.id
      }
    )

    # Broadcast conversation preview update
    ActionCable.server.broadcast(
      "support_conversation_#{support_conversation.id}",
      {
        type: "preview_update",
        html: ApplicationController.render(
          partial: "support_conversations/conversation_preview",
          locals: {
            conversation: support_conversation,
            is_admin: !is_from_admin
          }
        ),
        conversation_id: support_conversation.id
      }
    )
  end
end

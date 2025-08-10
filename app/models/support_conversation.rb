class SupportConversation < ApplicationRecord
  belongs_to :user
  has_many :support_messages, dependent: :destroy

  scope :with_messages, -> { where.not(last_message_at: nil) }
  scope :active, -> { where("last_message_at > ?", 48.hours.ago) }
  scope :recent, -> { order(last_message_at: :desc) }

  after_create :broadcast_new_conversation

  def last_message
    support_messages.order(:created_at).last
  end

  def unread_count_for_admin
    admin_unread_count
  end

  def unread_count_for_user
    user_unread_count
  end

  def mark_read_by_admin!
    update!(admin_unread_count: 0)
    support_messages.where(read_by_admin: false).update_all(read_by_admin: true)
  end

  def mark_read_by_user!
    update!(user_unread_count: 0)
    support_messages.where(read_by_user: false).update_all(read_by_user: true)
  end

  def increment_admin_unread!
    increment!(:admin_unread_count)
  end

  def increment_user_unread!
    increment!(:user_unread_count)
  end

  def update_last_message_time!
    update!(last_message_at: Time.current)
  end

  def self.cleanup_old_conversations
    where("last_message_at < ?", 48.hours.ago).destroy_all
  end

  private

  def broadcast_new_conversation
    ActionCable.server.broadcast(
      "admin_support_conversations",
      {
        type: "new_conversation",
        html: ApplicationController.render(
          partial: "support_conversations/conversation_preview",
          locals: { conversation: self, is_admin: true }
        ),
        conversation_id: id
      }
    )
  end
end

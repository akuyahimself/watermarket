# app/models/support_message.rb
class SupportMessage < ApplicationRecord
  belongs_to :support_conversation
  belongs_to :user

  validates :content, presence: true

  scope :recent, -> { order(:created_at) }

  after_create :update_conversation_counters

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
end

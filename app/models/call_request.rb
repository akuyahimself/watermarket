# app/models/call_request.rb
class CallRequest < ApplicationRecord
  validates :phone_number, presence: true,
                           format: { with: /\A[\+\-\(\)\d\s]+\z/, message: "must be a valid phone number" }

  enum :status, { pending: 0, done: 1 }

  scope :recent, -> { order(created_at: :desc) }
  scope :by_status, ->(status) { where(status: status) }
end

# app/models/call_request.rb
class CallRequest < ApplicationRecord
  validates :phone_number, presence: true,
                           format: { with: /\A[\+\-\(\)\d\s]+\z/, message: "must be a valid phone number" }

  enum :status, { pending: 0, done: 1 }

  scope :recent, -> { order(created_at: :desc) }
  scope :by_status, ->(status) { where(status: status) }

  after_create :broadcast_request

  private

  def broadcast_request
    ActionCable.server.broadcast(
      "call_requests_admin",
      {
        type: "call_request",
        html: ApplicationController.render(
          partial: "admin/call_requests/call_request",
          locals: { request: self, index: 0 }
        )
      }
    )
  end
end

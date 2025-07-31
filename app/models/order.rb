class Order < ApplicationRecord
  belongs_to :user, optional: true
  has_many :line_items, dependent: :nullify

  enum :pay_type, {
    "Check Payment" => 0,
    "Credit Card" => 1,
    "Purchase Order" => 2
  }

  enum :status, {
    "pending" => 0,
    "shipped" => 1,
    "delivered" => 2
  }

  validates :name, :address, :email, presence: true
  validates :pay_type, inclusion: { in: pay_types.keys }
  validates :status, inclusion: { in: statuses.keys }
  validate :must_have_line_items
  validate :validate_pay_type_params

  attr_accessor :pay_type_params

  private

  def must_have_line_items
    errors.add(:base, "Order must have at least one item") if line_items.empty?
  end

  def validate_pay_type_params
    if pay_type_params.present?
      errors.add(:routing_number, "can't be blank") if pay_type_params[:routing_number].blank?
      errors.add(:account_number, "can't be blank") if pay_type_params[:account_number].blank?
    end
  end
end

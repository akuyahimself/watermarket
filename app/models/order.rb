class Order < ApplicationRecord
  has_many :line_items, dependent: :nullify

  enum :pay_type, {
    "Check" => 0,
    "Credit card" => 1,
    "Purchase order" => 2
  }

  validates :name, :address, :email, presence: true
  validates :pay_type, inclusion: { in: pay_types.keys }
  validate :must_have_line_items

  private

  def must_have_line_items
    errors.add(:base, "Order must have at least one item") if line_items.empty?
  end
end

class LineItem < ApplicationRecord
  belongs_to :product
  belongs_to :cart, optional: true
  belongs_to :order, optional: true

  validates :quantity, numericality: { greater_than_or_equal_to: 1 }
  validate :cart_or_order_present

  private

  def cart_or_order_present
    if cart_id.blank? && order_id.blank?
      errors.add(:base, "Line item must belong to a cart or an order")
    end
  end
end

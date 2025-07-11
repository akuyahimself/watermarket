class Product < ApplicationRecord
  has_many :line_items
  before_destroy :ensure_not_referenced_by_any_line_item

  validates :title, :description, :image_url, presence: true
  validates :title, uniqueness: true
  validates :price, numericality: { greater_than_or_equal_to: 0.1 }
  validates :image_url, allow_blank: false, format: {
    with: /\Ahttps?:\/\/.*\.(jpg|png)\z/i,
    message: "must be a URL for JPG or PNG image."
  }

  private

  # Ensure there are no referencing line items
  def ensure_not_referenced_by_any_line_item
    unless line_items.empty?
      errors.add(:base, "There are still some line items present")
      throw :abort
    end
  end
end

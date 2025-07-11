class Product < ApplicationRecord
  has_many :line_items
  before_destroy :ensure_not_referenced_by_any_line_item
  validates :title, :descriprtion, :image_url, presence: true
  validates :title, uniqueness: true
  validates :price, numericality: { greater_than_or_equal_to: 0.1 }
  validates :image_url, allow_blank: false, format: {
    with: %r{\.(jpg|png)\z}i,
    message: "must be a URL for JPG or PNG image."
}
private
  # ensuring there is no referencing line_items left
  def ensure_not_referenced_by_any_line_item
    unless line_items.empty?
      errors.add(:base, "There is still some line items present")
      throw :abort
    end
  end
end

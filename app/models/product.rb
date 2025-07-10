class Product < ApplicationRecord
  validates :title, :descriprtion, :image_url, presence: true
  validates :title, uniqueness: true
  validates :price, numericality: { greater_than_or_equal_to: 0.1 }
  validates :image_url, allow_blank: false, format: {
    with: %r{\.(jpg|png)\z}i,
    message: "must be a URL for JPG or PNG image."
}
end

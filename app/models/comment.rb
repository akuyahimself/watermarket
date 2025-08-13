class Comment < ApplicationRecord
  belongs_to :product
  belongs_to :user

  validates :text, presence: true, length: { maximum: 300 }
  validates :rating, presence: true, inclusion: { in: 1..5 }
end

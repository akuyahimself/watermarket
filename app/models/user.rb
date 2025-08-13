# app/models/user.rb
class User < ApplicationRecord
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable

  validates :name, presence: true

  has_one :cart
  has_many :orders
  has_one :support_conversation, dependent: :destroy
  has_many :support_messages, dependent: :destroy
  has_many :comments, dependent: :destroy

  def admin?
    self.admin == true
  end
end

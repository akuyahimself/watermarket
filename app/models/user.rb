class User < ApplicationRecord
     devise :database_authenticatable, :registerable,
            :recoverable, :rememberable, :validatable
     validates :name, presence: true
     has_one :cart
     has_many :orders
end

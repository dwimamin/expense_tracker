package models

import (
	"time"

	"gorm.io/gorm"
)

type Expense struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
	Description string         `gorm:"size:255;not null" json:"description"`
	Amount      float64        `gorm:"not null" json:"amount"`
	SpentAt     time.Time      `gorm:"not null" json:"spentAt"`
	Notes       *string        `json:"notes,omitempty"`
	CategoryID  uint           `gorm:"not null" json:"categoryId"`
	Category    *Category      `json:"category,omitempty"`
	UserID      uint           `gorm:"not null" json:"userId"`
	User        *User          `json:"user,omitempty"`
}

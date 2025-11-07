package controllers

import (
	"errors"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"expense-backend/models"
)

const dateLayout = "2006-01-02"

type expenseRequest struct {
	Description string  `json:"description" binding:"required"`
	Amount      float64 `json:"amount" binding:"required"`
	SpentAt     string  `json:"spentAt" binding:"required"`
	Notes       *string `json:"notes"`
	CategoryID  uint    `json:"categoryId" binding:"required"`
}

func ListExpenses(c *gin.Context) {
	user, err := getUserFromContext(c)
	if err != nil {
		handleUserNotFound(c)
		return
	}

	db := getDB().Where("user_id = ?", user.ID)

	if categoryID := c.Query("categoryId"); categoryID != "" {
		db = db.Where("category_id = ?", categoryID)
	}

	if startDate := c.Query("startDate"); startDate != "" {
		if parsed, err := time.Parse(dateLayout, startDate); err == nil {
			db = db.Where("spent_at >= ?", parsed)
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid startDate format"})
			return
		}
	}

	if endDate := c.Query("endDate"); endDate != "" {
		if parsed, err := time.Parse(dateLayout, endDate); err == nil {
			db = db.Where("spent_at <= ?", parsed)
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid endDate format"})
			return
		}
	}

	var expenses []models.Expense
	if err := db.Preload("Category").Order("spent_at desc").Find(&expenses).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, expenses)
}

func CreateExpense(c *gin.Context) {
	user, err := getUserFromContext(c)
	if err != nil {
		handleUserNotFound(c)
		return
	}

	var payload expenseRequest
	if !bindJSONOrAbort(c, &payload) {
		return
	}

	spentAt, err := time.Parse(dateLayout, payload.SpentAt)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid spentAt format"})
		return
	}

	if err := ensureCategoryBelongsToUser(payload.CategoryID, user.ID); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "category not found"})
			return
		}

		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	expense := models.Expense{
		Description: payload.Description,
		Amount:      payload.Amount,
		SpentAt:     spentAt,
		Notes:       payload.Notes,
		CategoryID:  payload.CategoryID,
		UserID:      user.ID,
	}

	if err := getDB().Create(&expense).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, expense)
}

func UpdateExpense(c *gin.Context) {
	user, err := getUserFromContext(c)
	if err != nil {
		handleUserNotFound(c)
		return
	}

	var payload expenseRequest
	if !bindJSONOrAbort(c, &payload) {
		return
	}

	spentAt, err := time.Parse(dateLayout, payload.SpentAt)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid spentAt format"})
		return
	}

	if err := ensureCategoryBelongsToUser(payload.CategoryID, user.ID); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "category not found"})
			return
		}

		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var expense models.Expense
	if err := getDB().Where("id = ? AND user_id = ?", c.Param("id"), user.ID).First(&expense).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "expense not found"})
			return
		}

		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	expense.Description = payload.Description
	expense.Amount = payload.Amount
	expense.SpentAt = spentAt
	expense.Notes = payload.Notes
	expense.CategoryID = payload.CategoryID

	if err := getDB().Save(&expense).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, expense)
}

func DeleteExpense(c *gin.Context) {
	user, err := getUserFromContext(c)
	if err != nil {
		handleUserNotFound(c)
		return
	}

	result := getDB().Where("id = ? AND user_id = ?", c.Param("id"), user.ID).Delete(&models.Expense{})
	if err := result.Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "expense not found"})
		return
	}

	c.Status(http.StatusNoContent)
}

func ensureCategoryBelongsToUser(categoryID, userID uint) error {
	var category models.Category
	return getDB().Where("id = ? AND user_id = ?", categoryID, userID).First(&category).Error
}

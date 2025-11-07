package controllers

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"expense-backend/models"
)

type categoryRequest struct {
	Name      string `json:"name" binding:"required"`
	IsDefault *bool  `json:"isDefault"`
}

func ListCategories(c *gin.Context) {
	user, err := getUserFromContext(c)
	if err != nil {
		handleUserNotFound(c)
		return
	}

	var categories []models.Category
	if err := getDB().Where("user_id = ?", user.ID).Find(&categories).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, categories)
}

func CreateCategory(c *gin.Context) {
	user, err := getUserFromContext(c)
	if err != nil {
		handleUserNotFound(c)
		return
	}

	var payload categoryRequest
	if !bindJSONOrAbort(c, &payload) {
		return
	}

	category := models.Category{
		Name:   payload.Name,
		UserID: user.ID,
	}

	if payload.IsDefault != nil {
		category.IsDefault = *payload.IsDefault
	}

	if err := getDB().Create(&category).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, category)
}

func UpdateCategory(c *gin.Context) {
	user, err := getUserFromContext(c)
	if err != nil {
		handleUserNotFound(c)
		return
	}

	var payload categoryRequest
	if !bindJSONOrAbort(c, &payload) {
		return
	}

	var category models.Category
	if err := getDB().Where("id = ? AND user_id = ?", c.Param("id"), user.ID).First(&category).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "category not found"})
			return
		}

		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	category.Name = payload.Name
	if payload.IsDefault != nil {
		category.IsDefault = *payload.IsDefault
	}

	if err := getDB().Save(&category).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, category)
}

func DeleteCategory(c *gin.Context) {
	user, err := getUserFromContext(c)
	if err != nil {
		handleUserNotFound(c)
		return
	}

	result := getDB().Where("id = ? AND user_id = ?", c.Param("id"), user.ID).Delete(&models.Category{})
	if err := result.Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "category not found"})
		return
	}

	c.Status(http.StatusNoContent)
}

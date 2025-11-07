package routes

import (
	"github.com/gin-gonic/gin"

	"expense-backend/controllers"
)

func Register(router *gin.Engine) {
	api := router.Group("/api")

	api.GET("/users", controllers.ListUsers)
	api.POST("/users", controllers.CreateUser)

	categories := api.Group("/categories")
	{
		categories.GET("", controllers.ListCategories)
		categories.POST("", controllers.CreateCategory)
		categories.PUT(":id", controllers.UpdateCategory)
		categories.DELETE(":id", controllers.DeleteCategory)
	}

	expenses := api.Group("/expenses")
	{
		expenses.GET("", controllers.ListExpenses)
		expenses.POST("", controllers.CreateExpense)
		expenses.PUT(":id", controllers.UpdateExpense)
		expenses.DELETE(":id", controllers.DeleteExpense)
	}
}

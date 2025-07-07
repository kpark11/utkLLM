# R Programming Tutorial

## Introduction
R is a programming language and environment for statistical computing and graphics. It's widely used for data analysis, statistical modeling, and visualization.

## Installation
1. Download R from [CRAN](https://cran.r-project.org/)
2. Install RStudio IDE (recommended) from [RStudio](https://www.rstudio.com/)

## Basic Syntax

### Variables and Data Types
```r
# Numeric
x <- 5
y <- 3.14

# Character
name <- "John"
text <- 'Hello World'

# Logical
is_true <- TRUE
is_false <- FALSE

# Vector
numbers <- c(1, 2, 3, 4, 5)
names <- c("Alice", "Bob", "Charlie")
```

### Basic Operations
```r
# Arithmetic
result <- 10 + 5
difference <- 10 - 3
product <- 4 * 6
quotient <- 20 / 4

# Comparison
10 > 5    # TRUE
10 == 10  # TRUE
10 != 5   # TRUE
```

## Data Structures

### Vectors
```r
# Create vectors
numeric_vector <- c(1, 2, 3, 4, 5)
character_vector <- c("a", "b", "c")

# Access elements
numeric_vector[1]     # First element
numeric_vector[1:3]   # First three elements
```

### Data Frames
```r
# Create data frame
df <- data.frame(
    name = c("Alice", "Bob", "Charlie"),
    age = c(25, 30, 35),
    city = c("NYC", "LA", "Chicago")
)

# View data
head(df)
str(df)
summary(df)

# Access columns
df$name
df[, "age"]
df[1:2, ]  # First two rows
```

### Lists
```r
# Create list
my_list <- list(
    numbers = c(1, 2, 3),
    text = "Hello",
    logical = TRUE
)

# Access list elements
my_list$numbers
my_list[[1]]
```

## Control Structures

### If-Else Statements
```r
x <- 10

if (x > 5) {
    print("x is greater than 5")
} else if (x == 5) {
    print("x equals 5")
} else {
    print("x is less than 5")
}
```

### Loops
```r
# For loop
for (i in 1:5) {
    print(i)
}

# While loop
i <- 1
while (i <= 5) {
    print(i)
    i <- i + 1
}
```

## Functions

### Built-in Functions
```r
# Mathematical functions
mean(c(1, 2, 3, 4, 5))
sum(c(1, 2, 3, 4, 5))
max(c(1, 2, 3, 4, 5))
min(c(1, 2, 3, 4, 5))

# String functions
nchar("Hello")           # Length
paste("Hello", "World")  # Concatenate
substr("Hello", 1, 3)    # Substring
```

### Custom Functions
```r
# Define function
calculate_area <- function(length, width) {
    area <- length * width
    return(area)
}

# Call function
result <- calculate_area(5, 3)
print(result)
```

## Data Import/Export

### Reading Data
```r
# CSV files
data <- read.csv("file.csv")

# Excel files (requires readxl package)
library(readxl)
data <- read_excel("file.xlsx")

# Text files
data <- read.table("file.txt", header = TRUE)
```

### Writing Data
```r
# CSV files
write.csv(df, "output.csv", row.names = FALSE)

# Text files
write.table(df, "output.txt", sep = "\t")
```

## Basic Data Analysis

### Summary Statistics
```r
# For numeric data
summary(df$age)
mean(df$age)
median(df$age)
sd(df$age)        # Standard deviation
var(df$age)       # Variance
```

### Data Manipulation
```r
# Filter data
subset(df, age > 25)

# Sort data
df[order(df$age), ]

# Add new column
df$age_group <- ifelse(df$age >= 30, "Senior", "Junior")
```

## Basic Plotting

### Base R Plots
```r
# Scatter plot
plot(df$age, df$salary)

# Histogram
hist(df$age)

# Box plot
boxplot(df$age)

# Bar plot
barplot(table(df$city))
```

### ggplot2 (Advanced Plotting)
```r
library(ggplot2)
library(dplyr)
library(scales)
library(RColorBrewer)

# Create sample data for advanced examples
set.seed(123)
advanced_df <- data.frame(
    name = paste("Person", 1:100),
    age = round(rnorm(100, 35, 10)),
    salary = round(rnorm(100, 75000, 20000)),
    department = sample(c("Engineering", "Marketing", "Sales", "HR"), 100, replace = TRUE),
    experience = round(runif(100, 0, 15)),
    performance = round(rnorm(100, 7.5, 1.5), 1)
)

# Professional scatter plot with multiple aesthetics
ggplot(advanced_df, aes(x = age, y = salary, color = department, size = experience)) +
    geom_point(alpha = 0.7) +
    geom_smooth(method = "lm", se = TRUE, color = "black", linetype = "dashed") +
    scale_y_continuous(labels = dollar_format()) +
    scale_color_brewer(type = "qual", palette = "Set2") +
    scale_size_continuous(range = c(2, 8)) +
    labs(
        title = "Employee Salary Analysis",
        subtitle = "Relationship between age, salary, and experience by department",
        x = "Age (years)",
        y = "Annual Salary",
        color = "Department",
        size = "Experience (years)",
        caption = "Source: HR Database 2024"
    ) +
    theme_minimal() +
    theme(
        plot.title = element_text(size = 16, face = "bold"),
        plot.subtitle = element_text(size = 12, color = "gray60"),
        legend.position = "bottom",
        panel.grid.minor = element_blank()
    )

# Advanced bar plot with custom styling
salary_by_dept <- advanced_df %>%
    group_by(department) %>%
    summarise(
        avg_salary = mean(salary),
        median_salary = median(salary),
        count = n(),
        .groups = "drop"
    )

ggplot(salary_by_dept, aes(x = reorder(department, avg_salary))) +
    geom_col(aes(y = avg_salary), fill = "steelblue", alpha = 0.8, width = 0.7) +
    geom_text(aes(y = avg_salary, label = dollar(avg_salary)), 
              hjust = -0.1, size = 4, fontface = "bold") +
    coord_flip() +
    scale_y_continuous(labels = dollar_format(), expand = expansion(mult = c(0, 0.1))) +
    labs(
        title = "Average Salary by Department",
        subtitle = "Engineering leads in compensation",
        x = "Department",
        y = "Average Annual Salary",
        caption = "Data as of 2024"
    ) +
    theme_minimal() +
    theme(
        plot.title = element_text(size = 14, face = "bold"),
        axis.text.y = element_text(size = 12),
        panel.grid.major.y = element_blank(),
        panel.grid.minor = element_blank()
    )

# Multi-panel plot (faceting)
ggplot(advanced_df, aes(x = experience, y = performance)) +
    geom_point(aes(color = department), alpha = 0.7, size = 2) +
    geom_smooth(method = "lm", se = TRUE, color = "red", size = 0.8) +
    facet_wrap(~department, scales = "free") +
    scale_color_brewer(type = "qual", palette = "Dark2") +
    labs(
        title = "Performance vs Experience by Department",
        x = "Years of Experience",
        y = "Performance Rating (1-10)",
        color = "Department"
    ) +
    theme_bw() +
    theme(
        strip.background = element_rect(fill = "lightblue"),
        strip.text = element_text(face = "bold"),
        legend.position = "none"
    )

# Advanced histogram with density overlay
ggplot(advanced_df, aes(x = salary)) +
    geom_histogram(aes(y = ..density..), bins = 20, fill = "lightblue", 
                   color = "white", alpha = 0.7) +
    geom_density(color = "red", size = 1) +
    geom_vline(aes(xintercept = mean(salary)), color = "blue", 
               linetype = "dashed", size = 1) +
    scale_x_continuous(labels = dollar_format()) +
    labs(
        title = "Distribution of Employee Salaries",
        subtitle = "Histogram with density curve overlay",
        x = "Annual Salary",
        y = "Density",
        caption = "Blue line shows mean salary"
    ) +
    theme_classic()
```

## Package Management
```r
# Install packages
install.packages("dplyr")
install.packages("ggplot2")

# Load packages
library(dplyr)
library(ggplot2)

# Check installed packages
library()
```

## Advanced Coding Techniques

### REST API Calls
```r
# Install required packages for API calls
install.packages(c("httr", "jsonlite", "curl"))

library(httr)
library(jsonlite)
library(dplyr)

# Simple GET request
get_weather_data <- function(city = "London") {
    base_url <- "http://api.openweathermap.org/data/2.5/weather"
    api_key <- "YOUR_API_KEY"  # Get from openweathermap.org
    
    response <- GET(
        url = base_url,
        query = list(
            q = city,
            appid = api_key,
            units = "metric"
        )
    )
    
    # Check if request was successful
    if (status_code(response) == 200) {
        data <- fromJSON(content(response, "text"))
        
        # Extract relevant information
        weather_info <- data.frame(
            city = data$name,
            country = data$sys$country,
            temperature = data$main$temp,
            feels_like = data$main$feels_like,
            humidity = data$main$humidity,
            pressure = data$main$pressure,
            description = data$weather$description[1],
            timestamp = Sys.time(),
            stringsAsFactors = FALSE
        )
        
        return(weather_info)
    } else {
        stop(paste("API request failed with status:", status_code(response)))
    }
}

# Example usage
# weather <- get_weather_data("New York")
# print(weather)

# POST request example (sending data)
send_user_data <- function(user_info) {
    api_url <- "https://jsonplaceholder.typicode.com/posts"
    
    response <- POST(
        url = api_url,
        body = list(
            title = user_info$title,
            body = user_info$content,
            userId = user_info$user_id
        ),
        encode = "json",
        add_headers("Content-Type" = "application/json")
    )
    
    if (status_code(response) %in% c(200, 201)) {
        result <- fromJSON(content(response, "text"))
        return(result)
    } else {
        stop(paste("POST request failed with status:", status_code(response)))
    }
}

# Example usage
# user_data <- list(
#     title = "My R Analysis",
#     content = "Results from my data analysis",
#     user_id = 123
# )
# result <- send_user_data(user_data)

# Advanced API with authentication
github_api_call <- function(username, token = NULL) {
    base_url <- "https://api.github.com/users"
    url <- paste0(base_url, "/", username, "/repos")
    
    # Add authentication if token provided
    if (!is.null(token)) {
        headers <- add_headers(Authorization = paste("token", token))
    } else {
        headers <- add_headers()
    }
    
    response <- GET(url, headers)
    
    if (status_code(response) == 200) {
        repos <- fromJSON(content(response, "text"))
        
        # Extract useful information
        repo_data <- data.frame(
            name = repos$name,
            language = repos$language,
            stars = repos$stargazers_count,
            forks = repos$forks_count,
            created = as.Date(repos$created_at),
            updated = as.Date(repos$updated_at),
            stringsAsFactors = FALSE
        )
        
        return(repo_data)
    } else {
        stop(paste("GitHub API request failed with status:", status_code(response)))
    }
}

# Example usage
# repos <- github_api_call("hadley")  # Hadley Wickham's repos
# head(repos)
```

### Advanced Data Manipulation with dplyr
```r
library(dplyr)
library(tidyr)
library(lubridate)

# Create complex sample dataset
set.seed(42)
sales_data <- data.frame(
    date = seq(as.Date("2023-01-01"), as.Date("2023-12-31"), by = "day"),
    product = sample(c("Laptop", "Mouse", "Keyboard", "Monitor"), 365, replace = TRUE),
    region = sample(c("North", "South", "East", "West"), 365, replace = TRUE),
    sales_rep = sample(paste("Rep", 1:10), 365, replace = TRUE),
    quantity = sample(1:20, 365, replace = TRUE),
    unit_price = round(runif(365, 10, 500), 2),
    customer_type = sample(c("Individual", "Business"), 365, replace = TRUE, prob = c(0.3, 0.7))
) %>%
    mutate(
        total_sale = quantity * unit_price,
        month = month(date, label = TRUE),
        quarter = quarter(date),
        day_of_week = wday(date, label = TRUE)
    )

# Advanced data analysis pipeline
monthly_analysis <- sales_data %>%
    # Group by multiple variables
    group_by(month, product, region) %>%
    # Calculate multiple summary statistics
    summarise(
        total_revenue = sum(total_sale),
        avg_sale = mean(total_sale),
        total_quantity = sum(quantity),
        num_transactions = n(),
        unique_customers = n_distinct(sales_rep),
        .groups = "drop"
    ) %>%
    # Add calculated columns
    mutate(
        revenue_per_transaction = total_revenue / num_transactions,
        avg_quantity_per_transaction = total_quantity / num_transactions
    ) %>%
    # Filter for significant sales
    filter(total_revenue > 1000) %>%
    # Arrange by revenue
    arrange(desc(total_revenue))

# Complex aggregation with window functions
rep_performance <- sales_data %>%
    group_by(sales_rep, month) %>%
    summarise(monthly_revenue = sum(total_sale), .groups = "drop") %>%
    group_by(sales_rep) %>%
    mutate(
        total_annual_revenue = sum(monthly_revenue),
        avg_monthly_revenue = mean(monthly_revenue),
        best_month_revenue = max(monthly_revenue),
        worst_month_revenue = min(monthly_revenue),
        revenue_rank = dense_rank(desc(total_annual_revenue)),
        cumulative_revenue = cumsum(monthly_revenue),
        revenue_growth = (monthly_revenue - lag(monthly_revenue)) / lag(monthly_revenue) * 100
    ) %>%
    ungroup()

# Pivot data for analysis
revenue_pivot <- sales_data %>%
    group_by(month, product) %>%
    summarise(revenue = sum(total_sale), .groups = "drop") %>%
    pivot_wider(
        names_from = product,
        values_from = revenue,
        values_fill = 0
    ) %>%
    # Add row totals
    rowwise() %>%
    mutate(Total = sum(c_across(-month), na.rm = TRUE)) %>%
    ungroup()

print(head(revenue_pivot))
```

### Advanced Statistical Analysis
```r
library(broom)
library(corrplot)
library(cluster)

# Multiple regression analysis
model_data <- sales_data %>%
    group_by(date) %>%
    summarise(
        daily_revenue = sum(total_sale),
        daily_quantity = sum(quantity),
        num_transactions = n(),
        avg_price = mean(unit_price),
        .groups = "drop"
    ) %>%
    mutate(
        day_of_year = yday(date),
        is_weekend = wday(date) %in% c(1, 7),
        season = case_when(
            month(date) %in% c(12, 1, 2) ~ "Winter",
            month(date) %in% c(3, 4, 5) ~ "Spring",
            month(date) %in% c(6, 7, 8) ~ "Summer",
            month(date) %in% c(9, 10, 11) ~ "Fall"
        )
    )

# Build multiple regression model
revenue_model <- lm(daily_revenue ~ daily_quantity + avg_price + is_weekend + season, 
                   data = model_data)

# Get tidy model results
model_summary <- tidy(revenue_model)
model_metrics <- glance(revenue_model)

print(model_summary)
print(paste("R-squared:", round(model_metrics$r.squared, 3)))

# Correlation analysis
numeric_cols <- sales_data %>%
    select(quantity, unit_price, total_sale) %>%
    cor()

# Visualize correlation matrix
corrplot(numeric_cols, method = "color", type = "upper", 
         order = "hclust", tl.cex = 0.8, tl.col = "black")

# Customer segmentation using clustering
customer_summary <- sales_data %>%
    group_by(sales_rep) %>%
    summarise(
        total_revenue = sum(total_sale),
        avg_order_value = mean(total_sale),
        total_orders = n(),
        unique_products = n_distinct(product),
        .groups = "drop"
    ) %>%
    # Standardize variables for clustering
    mutate(
        across(c(total_revenue, avg_order_value, total_orders, unique_products), scale)
    )

# Perform k-means clustering
set.seed(123)
kmeans_result <- kmeans(customer_summary[, -1], centers = 3)

# Add cluster assignments
customer_summary$cluster <- factor(kmeans_result$cluster)

# Visualize clusters
library(ggplot2)
ggplot(customer_summary, aes(x = total_revenue, y = avg_order_value, color = cluster)) +
    geom_point(size = 3, alpha = 0.7) +
    labs(
        title = "Customer Segmentation Analysis",
        x = "Total Revenue (Standardized)",
        y = "Average Order Value (Standardized)",
        color = "Customer Segment"
    ) +
    theme_minimal()
```

### Interactive Visualizations
```r
# Install packages for interactive plots
# install.packages(c("plotly", "DT", "leaflet"))

library(plotly)
library(DT)

# Convert ggplot to interactive plot
static_plot <- ggplot(sales_data, aes(x = date, y = total_sale, color = product)) +
    geom_point(alpha = 0.6) +
    geom_smooth(method = "loess", se = FALSE) +
    labs(title = "Sales Trends Over Time", x = "Date", y = "Total Sale") +
    theme_minimal()

# Make it interactive
interactive_plot <- ggplotly(static_plot)
# interactive_plot  # Uncomment to display

# Interactive data table
create_interactive_table <- function(data) {
    datatable(
        data,
        extensions = 'Buttons',
        options = list(
            dom = 'Bfrtip',
            buttons = c('copy', 'csv', 'excel', 'pdf', 'print'),
            pageLength = 25,
            scrollX = TRUE
        ),
        filter = 'top',
        rownames = FALSE
    )
}

# Example usage
# create_interactive_table(monthly_analysis)

# 3D scatter plot
plot_3d <- plot_ly(
    data = sales_data,
    x = ~quantity,
    y = ~unit_price,
    z = ~total_sale,
    color = ~product,
    type = "scatter3d",
    mode = "markers"
) %>%
    layout(
        title = "3D Sales Analysis",
        scene = list(
            xaxis = list(title = "Quantity"),
            yaxis = list(title = "Unit Price"),
            zaxis = list(title = "Total Sale")
        )
    )

# plot_3d  # Uncomment to display
```

### Error Handling and Debugging
```r
# Safe function with error handling
safe_api_call <- function(url, max_retries = 3) {
    for (attempt in 1:max_retries) {
        tryCatch({
            response <- GET(url, timeout(10))
            
            if (status_code(response) == 200) {
                return(fromJSON(content(response, "text")))
            } else {
                warning(paste("Attempt", attempt, "failed with status:", status_code(response)))
            }
        }, error = function(e) {
            warning(paste("Attempt", attempt, "failed with error:", e$message))
            if (attempt == max_retries) {
                stop("All retry attempts failed")
            }
            Sys.sleep(2^attempt)  # Exponential backoff
        })
    }
}

# Function with input validation
calculate_metrics <- function(data, grouping_var, metric_var) {
    # Input validation
    stopifnot(
        "Data must be a data frame" = is.data.frame(data),
        "Grouping variable must exist in data" = grouping_var %in% names(data),
        "Metric variable must exist in data" = metric_var %in% names(data),
        "Metric variable must be numeric" = is.numeric(data[[metric_var]])
    )
    
    result <- data %>%
        group_by(!!sym(grouping_var)) %>%
        summarise(
            count = n(),
            mean_val = mean(!!sym(metric_var), na.rm = TRUE),
            median_val = median(!!sym(metric_var), na.rm = TRUE),
            sd_val = sd(!!sym(metric_var), na.rm = TRUE),
            .groups = "drop"
        )
    
    return(result)
}

# Usage with error handling
result <- tryCatch({
    calculate_metrics(sales_data, "product", "total_sale")
}, error = function(e) {
    cat("Error occurred:", e$message, "\n")
    return(NULL)
})
```

### Performance Optimization
```r
# Efficient data processing with data.table
# install.packages("data.table")
library(data.table)

# Convert to data.table for faster operations
sales_dt <- as.data.table(sales_data)

# Fast aggregation
system.time({
    # data.table syntax: DT[i, j, by]
    fast_summary <- sales_dt[,
        .(total_revenue = sum(total_sale),
          avg_price = mean(unit_price),
          transactions = .N),
        by = .(product, region)
    ]
})

# Memory-efficient operations
# Use foreach for parallel processing
# install.packages(c("foreach", "doParallel"))
library(foreach)
library(doParallel)

# Set up parallel backend
cl <- makeCluster(detectCores() - 1)
registerDoParallel(cl)

# Parallel computation example
system.time({
    parallel_results <- foreach(product_name = unique(sales_data$product),
                               .combine = rbind,
                               .packages = c("dplyr")) %dopar% {
        sales_data %>%
            filter(product == product_name) %>%
            summarise(
                product = product_name,
                total_revenue = sum(total_sale),
                avg_daily_sales = mean(total_sale)
            )
    }
})

# Clean up
stopCluster(cl)

# Profiling code performance
# install.packages("profvis")
library(profvis)

# Profile a function
profvis({
    result <- sales_data %>%
        group_by(product, region, month) %>%
        summarise(
            revenue = sum(total_sale),
            quantity = sum(quantity),
            .groups = "drop"
        ) %>%
        mutate(
            avg_price = revenue / quantity,
            revenue_rank = dense_rank(desc(revenue))
        )
})
```

## Best Practices

### Code Organization
```r
# 1. Use meaningful variable names
customer_revenue_data <- read.csv("sales.csv")  # Good
d <- read.csv("sales.csv")                      # Bad

# 2. Function documentation with roxygen2
#' Calculate Customer Lifetime Value
#'
#' @param revenue_data A data frame containing customer revenue information
#' @param customer_id Column name containing customer identifiers
#' @param revenue_col Column name containing revenue values
#' @return A data frame with customer CLV calculations
#' @export
#' @examples
#' clv_result <- calculate_clv(sales_data, "customer_id", "total_sale")
calculate_clv <- function(revenue_data, customer_id, revenue_col) {
    # Function implementation
}

# 3. Use consistent style (follow tidyverse style guide)
# Good
sales_summary <- sales_data %>%
    filter(date >= "2023-01-01") %>%
    group_by(product, region) %>%
    summarise(
        total_revenue = sum(total_sale),
        avg_revenue = mean(total_sale),
        .groups = "drop"
    )

# 4. Project structure
# project/
# ├── R/                    # R functions
# ├── data/                 # Raw data files
# ├── output/              # Results and plots
# ├── scripts/             # Analysis scripts
# ├── README.md
# └── project.Rproj

# 5. Use version control
# Create .gitignore for R projects
cat("
.Rhistory
.RData
.Ruserdata
*.Rproj
.DS_Store
output/
", file = ".gitignore")
```

### R Markdown for Reproducible Reports
```r
# Install R Markdown
install.packages(c("rmarkdown", "knitr"))

# Create professional report template
rmarkdown_template <- '
---
title: "Sales Analysis Report"
author: "Your Name"
date: "`r Sys.Date()`"
output:
  html_document:
    toc: true
    toc_float: true
    theme: flatly
    highlight: tango
    code_folding: hide
  pdf_document:
    toc: true
---

```{r setup, include=FALSE}
knitr::opts_chunk$set(
    echo = TRUE,
    message = FALSE,
    warning = FALSE,
    fig.width = 10,
    fig.height = 6
)

# Load libraries
library(dplyr)
library(ggplot2)
library(knitr)
library(DT)
```

# Executive Summary

This report analyzes sales performance for 2023...

# Data Overview

```{r data-load}
# Load and clean data
sales_data <- read.csv("sales.csv")
```

# Key Findings

```{r analysis}
# Your analysis code here
```

# Recommendations

Based on the analysis...
'

# Write template to file
writeLines(rmarkdown_template, "sales_report.Rmd")
```

### Advanced Package Development
```r
# Create package structure
# install.packages("usethis")
library(usethis)

# Initialize new package
# create_package("mypackage")

# Set up package development
# use_git()
# use_readme_md()
# use_news_md()
# use_testthat()

# Add dependencies
# use_package("dplyr")
# use_package("ggplot2")

# Example package function with tests
# R/sales_analysis.R
analyze_sales_trends <- function(data, date_col, value_col, ...) {
    # Input validation
    if (!inherits(data, "data.frame")) {
        stop("Input must be a data frame")
    }
    
    # Analysis logic here
    result <- data %>%
        arrange(!!sym(date_col)) %>%
        mutate(
            trend = (!!sym(value_col) - lag(!!sym(value_col))) / lag(!!sym(value_col)) * 100
        )
    
    return(result)
}

# tests/testthat/test-sales-analysis.R
test_that("analyze_sales_trends works correctly", {
    test_data <- data.frame(
        date = as.Date(c("2023-01-01", "2023-01-02", "2023-01-03")),
        sales = c(100, 110, 121)
    )
    
    result <- analyze_sales_trends(test_data, "date", "sales")
    
    expect_equal(nrow(result), 3)
    expect_true("trend" %in% colnames(result))
    expect_equal(result$trend[2], 10)
})
```

### Environment Management and Configuration
```r
# Use .Renviron for sensitive data
# Create .Renviron file in project root
env_content <- "
API_KEY=your_secret_api_key
DATABASE_URL=your_database_url
DEBUG_MODE=TRUE
"

# Read environment variables
api_key <- Sys.getenv("API_KEY")
debug_mode <- as.logical(Sys.getenv("DEBUG_MODE", "FALSE"))

# Configuration management
config <- list(
    database = list(
        host = Sys.getenv("DB_HOST", "localhost"),
        port = as.numeric(Sys.getenv("DB_PORT", "5432")),
        name = Sys.getenv("DB_NAME", "sales_db")
    ),
    api = list(
        base_url = Sys.getenv("API_BASE_URL", "https://api.example.com"),
        timeout = as.numeric(Sys.getenv("API_TIMEOUT", "30"))
    ),
    logging = list(
        level = Sys.getenv("LOG_LEVEL", "INFO"),
        file = Sys.getenv("LOG_FILE", "app.log")
    )
)

# Logging setup
# install.packages("logger")
library(logger)

log_threshold(if (debug_mode) DEBUG else INFO)
log_appender(appender_tee(config$logging$file))

log_info("Application started")
log_debug("Debug information: {config$database$host}")
```

### Testing and Quality Assurance
```r
# Comprehensive testing strategy
library(testthat)

# Unit tests
test_that("Data validation works", {
    # Test valid input
    valid_data <- data.frame(x = 1:5, y = 6:10)
    expect_silent(validate_input(valid_data))
    
    # Test invalid input
    expect_error(validate_input("not a dataframe"))
    expect_error(validate_input(data.frame()))  # empty dataframe
})

# Integration tests
test_that("API integration works", {
    skip_if_offline()
    skip_if(Sys.getenv("API_KEY") == "", "API key not available")
    
    result <- fetch_external_data("test_endpoint")
    expect_is(result, "data.frame")
    expect_gt(nrow(result), 0)
})

# Performance benchmarking
# install.packages("microbenchmark")
library(microbenchmark)

# Compare different approaches
benchmark_results <- microbenchmark(
    base_r = aggregate(sales_data$total_sale, by = list(sales_data$product), FUN = sum),
    dplyr = sales_data %>% group_by(product) %>% summarise(total = sum(total_sale)),
    data_table = sales_dt[, .(total = sum(total_sale)), by = product],
    times = 100
)

print(benchmark_results)
```

### Production Deployment
```r
# Containerization with Docker
dockerfile_content <- '
FROM rocker/r-ver:4.3.0

# Install system dependencies
RUN apt-get update && apt-get install -y \\
    libcurl4-openssl-dev \\
    libssl-dev \\
    libxml2-dev

# Install R packages
RUN install2.r --error \\
    dplyr \\
    ggplot2 \\
    httr \\
    jsonlite \\
    rmarkdown

# Copy application files
COPY . /app
WORKDIR /app

# Set permissions
RUN chmod +x run_analysis.R

# Run application
CMD ["Rscript", "run_analysis.R"]
'

writeLines(dockerfile_content, "Dockerfile")

# Plumber API for web services
# install.packages("plumber")
library(plumber)

# Create API endpoints
#* @apiTitle Sales Analytics API
#* @apiDescription API for sales data analysis

#* Get sales summary by product
#* @param product Product name
#* @get /sales/summary
function(product = NULL) {
    if (is.null(product)) {
        # Return all products
        result <- sales_data %>%
            group_by(product) %>%
            summarise(
                total_revenue = sum(total_sale),
                avg_price = mean(unit_price),
                .groups = "drop"
            )
    } else {
        # Return specific product
        result <- sales_data %>%
            filter(product == !!product) %>%
            summarise(
                total_revenue = sum(total_sale),
                avg_price = mean(unit_price)
            )
    }
    
    return(result)
}

#* Predict sales
#* @param quantity:int Quantity to predict
#* @param price:numeric Unit price
#* @post /sales/predict
function(quantity, price) {
    prediction <- quantity * price * 1.1  # Simple model
    
    list(
        predicted_sale = prediction,
        confidence = 0.85,
        model_version = "1.0"
    )
}

# To run the API:
# pr <- plumb("api.R")
# pr$run(port = 8000)
```

## Getting Help and Resources

### Built-in Help System
```r
# Help for functions
?mean
help(plot)

# Search for help
??regression
help.search("linear model")

# Get examples
example(plot)
example(lm)

# Function arguments
args(lm)

# View source code
getMethod("plot", "data.frame")

# Package documentation
help(package = "dplyr")

# Vignettes (detailed tutorials)
vignette("dplyr")
browseVignettes("ggplot2")
```

### Online Resources and Communities

#### Essential Websites
- **R Documentation:** [rdocumentation.org](https://www.rdocumentation.org/)
- **CRAN Task Views:** [cran.r-project.org/web/views](https://cran.r-project.org/web/views/)
- **R-bloggers:** [r-bloggers.com](https://www.r-bloggers.com/)
- **Stack Overflow:** [stackoverflow.com/questions/tagged/r](https://stackoverflow.com/questions/tagged/r)

#### Books and Tutorials
- **R for Data Science:** [r4ds.had.co.nz](https://r4ds.had.co.nz/)
- **Advanced R:** [adv-r.hadley.nz](https://adv-r.hadley.nz/)
- **R Packages:** [r-pkgs.org](https://r-pkgs.org/)
- **Efficient R Programming:** [csgillespie.github.io/efficientR](https://csgillespie.github.io/efficientR/)

#### Package Ecosystems
```r
# Tidyverse (data manipulation and visualization)
install.packages("tidyverse")

# Data science stack
install.packages(c("caret", "randomForest", "glmnet", "xgboost"))

# Time series analysis
install.packages(c("forecast", "tseries", "zoo"))

# Spatial analysis
install.packages(c("sf", "sp", "rgdal", "leaflet"))

# Web development
install.packages(c("shiny", "shinydashboard", "DT"))

# Bioinformatics
# install.packages("BiocManager")
# BiocManager::install(c("Biostrings", "GenomicRanges"))
```

### Debugging and Troubleshooting
```r
# Debug mode
debug(my_function)
undebug(my_function)

# Browser for interactive debugging
my_function <- function(x) {
    browser()  # Stops execution here
    result <- x * 2
    return(result)
}

# Trace function calls
trace(lm)
untrace(lm)

# Check for errors without stopping
safely_run <- purrr::safely(risky_function)
result <- safely_run(data)
if (is.null(result$error)) {
    # Success
    processed_data <- result$result
} else {
    # Handle error
    cat("Error:", result$error$message)
}

# Session information for reproducibility
sessionInfo()
```

## Quick Reference Cheat Sheet

### Essential Commands
```r
# Data Import/Export
read.csv("file.csv")           # Import CSV
write.csv(df, "file.csv")      # Export CSV
load("data.RData")             # Load R objects
save(df, file = "data.RData")  # Save R objects

# Data Exploration
head(df)                       # First 6 rows
tail(df)                       # Last 6 rows
str(df)                        # Structure
summary(df)                    # Summary statistics
names(df)                      # Column names
dim(df)                        # Dimensions

# Data Manipulation
df$new_col <- values           # Add column
df[df$col > 5, ]              # Filter rows
df[, c("col1", "col2")]       # Select columns
merge(df1, df2, by = "id")    # Join data frames

# Statistics
mean(x)                        # Mean
median(x)                      # Median
sd(x)                          # Standard deviation
cor(x, y)                      # Correlation
lm(y ~ x, data = df)          # Linear regression
t.test(x, y)                  # T-test

# Plotting
plot(x, y)                     # Basic plot
hist(x)                        # Histogram
boxplot(x)                     # Box plot
barplot(table(x))             # Bar plot
```

### Keyboard Shortcuts (RStudio)
- `Ctrl + Enter`: Run current line/selection
- `Ctrl + Shift + Enter`: Run current chunk
- `Ctrl + Shift + S`: Source file
- `Ctrl + L`: Clear console
- `Tab`: Auto-complete
- `Ctrl + Up`: Command history
- `Ctrl + Shift + M`: Pipe operator (%>%)
- `Alt + -`: Assignment operator (<-)

## Project Examples

### Complete Data Analysis Workflow
```r
# 1. Setup and data loading
library(tidyverse)
library(lubridate)
library(scales)

# 2. Data cleaning and preparation
clean_data <- function(raw_data) {
    raw_data %>%
        # Remove duplicates
        distinct() %>%
        # Handle missing values
        filter(!is.na(important_column)) %>%
        # Standardize dates
        mutate(date = as.Date(date_column)) %>%
        # Create derived variables
        mutate(
            year = year(date),
            month = month(date, label = TRUE),
            revenue_category = case_when(
                revenue < 1000 ~ "Low",
                revenue < 5000 ~ "Medium",
                TRUE ~ "High"
            )
        )
}

# 3. Exploratory data analysis
explore_data <- function(data) {
    # Summary statistics
    cat("Data Summary:\n")
    print(summary(data))
    
    # Missing values check
    cat("\nMissing Values:\n")
    print(data %>% summarise_all(~sum(is.na(.))))
    
    # Key visualizations
    p1 <- ggplot(data, aes(x = date, y = revenue)) +
        geom_line() +
        labs(title = "Revenue Trend Over Time")
    
    p2 <- ggplot(data, aes(x = revenue_category, fill = revenue_category)) +
        geom_bar() +
        labs(title = "Distribution by Revenue Category")
    
    return(list(trend_plot = p1, category_plot = p2))
}

# 4. Statistical modeling
build_model <- function(data) {
    # Prepare modeling data
    model_data <- data %>%
        select(revenue, important_predictors) %>%
        na.omit()
    
    # Split data
    set.seed(123)
    train_idx <- sample(nrow(model_data), 0.8 * nrow(model_data))
    train_data <- model_data[train_idx, ]
    test_data <- model_data[-train_idx, ]
    
    # Build model
    model <- lm(revenue ~ ., data = train_data)
    
    # Evaluate model
    predictions <- predict(model, test_data)
    rmse <- sqrt(mean((test_data$revenue - predictions)^2))
    
    return(list(model = model, rmse = rmse, test_data = test_data))
}

# 5. Generate report
generate_report <- function(data, plots, model_results) {
    # Create R Markdown report programmatically
    report_content <- glue::glue('
    ---
    title: "Automated Analysis Report"
    date: "{Sys.Date()}"
    output: html_document
    ---
    
    # Data Summary
    
    The dataset contains {nrow(data)} observations.
    
    # Key Findings
    
    - Average revenue: ${scales::dollar(mean(data$revenue, na.rm = TRUE))}
    - Model RMSE: {round(model_results$rmse, 2)}
    
    # Visualizations
    
    {plots$trend_plot}
    
    # Model Results
    
    {broom::tidy(model_results$model)}
    ')
    
    writeLines(report_content, "automated_report.Rmd")
    rmarkdown::render("automated_report.Rmd")
}

# 6. Main execution function
run_analysis <- function(file_path) {
    # Load data
    raw_data <- read.csv(file_path)
    
    # Process data
    clean_data <- clean_data(raw_data)
    
    # Explore data
    plots <- explore_data(clean_data)
    
    # Build model
    model_results <- build_model(clean_data)
    
    # Generate report
    generate_report(clean_data, plots, model_results)
    
    cat("Analysis complete! Check automated_report.html\n")
}

# Usage: run_analysis("your_data.csv")
```

---

## Conclusion

This comprehensive R tutorial covers everything from basic syntax to advanced techniques including:

✅ **REST API Integration** - Making HTTP requests and handling responses  
✅ **Advanced Data Visualization** - Professional plots with ggplot2 and interactive visualizations  
✅ **Statistical Modeling** - Regression, clustering, and machine learning techniques  
✅ **Performance Optimization** - Efficient coding with data.table and parallel processing  
✅ **Production Deployment** - APIs, Docker containers, and reproducible reports  
✅ **Best Practices** - Code organization, testing, and package development  

### Next Steps for Learning

1. **Practice with Real Data** - Use datasets from your domain
2. **Build Packages** - Create reusable code for your organization
3. **Join the Community** - Contribute to open source R packages
4. **Specialize** - Focus on areas like machine learning, bioinformatics, or finance
5. **Stay Updated** - Follow R developments and new packages

Remember: R's strength lies in its vast ecosystem and active community. Don't hesitate to explore packages, ask questions, and share your work!

**Happy coding with R!** 📊🚀
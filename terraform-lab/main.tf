terraform {
  required_providers {
    local = {
      source = "hashicorp/local"
      version = "~> 2.4"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.25"
    }
  }
}

provider "local" {}

provider "kubernetes" {
  config_path = "~/.kube/config"
}

resource "local_file" "teste" {
  content  = "Terraform funcionando"
  filename = "teste.txt"
}
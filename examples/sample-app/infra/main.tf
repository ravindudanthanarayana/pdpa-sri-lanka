provider "aws" { region = "ap-southeast-1" }

resource "aws_s3_bucket" "kyc_uploads" { bucket = "lankalearn-nic-scans" }
resource "aws_s3_bucket_public_access_block" "kyc" {
  bucket                  = aws_s3_bucket.kyc_uploads.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_db_instance" "main" {
  identifier          = "lankalearn"
  engine              = "postgres"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  publicly_accessible = true
  storage_encrypted   = false
  backup_retention_period = 35
  username            = "app"
  password            = "SuperSecret123!"
  skip_final_snapshot = true
}

resource "aws_security_group_rule" "db_open" {
  type = "ingress"
  from_port = 5432
  to_port = 5432
  protocol = "tcp"
  cidr_blocks = ["0.0.0.0/0"]
  security_group_id = "sg-00000000"
}

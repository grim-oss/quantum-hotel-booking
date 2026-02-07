# spatial.tf
# ==========
# IoT Core for quantum IoT devices
resource "aws_iot_thing_type" "quantum_device" {
  name = "quantum_device"
  
  tags = local.tags
}

resource "aws_iot_thing" "spatial_sensors" {
  count = var.enable_ar_vr ? 5 : 0
  
  name = "${local.name}-spatial-sensor-${count.index}"
  
  thing_type_name = aws_iot_thing_type.quantum_device.name
  
  attributes = {
    Type      = "spatial"
    Quantum   = "enabled"
    Location  = "hotel-room-${count.index}"
  }
  
  tags = local.tags
}

# IoT Policy for quantum devices
resource "aws_iot_policy" "quantum_devices" {
  name = "${local.name}-quantum-devices"
  
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "iot:Connect",
          "iot:Publish",
          "iot:Subscribe",
          "iot:Receive"
        ]
        Resource = "*"
      }
    ]
  })
}

# IoT Rule for quantum telemetry
resource "aws_iot_topic_rule" "quantum_telemetry" {
  name        = "${local.name}_quantum_telemetry"
  description = "Route quantum telemetry to Timestream"
  enabled     = true
  sql         = "SELECT * FROM 'quantum/telemetry/+'"
  sql_version = "2016-03-23"
  
  timestream {
    database_name = aws_timestreamwrite_database.quantum_metrics.database_name
    table_name    = aws_timestreamwrite_table.quantum_telemetry.table_name
    
    dimension {
      name  = "device_id"
      value = "${thingName()}"
    }
    
    dimension {
      name  = "location"
      value = "${location}"
    }
    
    timestamp {
      unit  = "MILLISECONDS"
      value = "${timestamp()}"
    }
  }
  
  tags = local.tags
}

# Location Service for AR/VR
resource "aws_location_map" "quantum_hotel" {
  count = var.enable_ar_vr ? 1 : 0
  
  map_name = "${local.name}-hotel-map"
  
  configuration {
    style = "VectorHereBerlin"
  }
  
  tags = local.tags
}

resource "aws_location_place_index" "quantum_places" {
  count = var.enable_ar_vr ? 1 : 0
  
  data_source = "Here"
  index_name  = "${local.name}-places"
  
  tags = local.tags
}
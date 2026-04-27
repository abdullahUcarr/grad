package com.kartaca.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LocationCoordinatesDTO {
    private Double latitude;
    private Double longitude;
}
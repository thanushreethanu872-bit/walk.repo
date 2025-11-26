import { memo, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { DEFAULT_ZOOM_LEVEL } from "../constants/config";
import { LatLng, RouteSegment } from "../types/route";

type SafeRouteMapProps = {
  userLocation: LatLng | null;
  destination: LatLng | null;
  segments: RouteSegment[];
  selectedSegmentId?: string;
  onMapLongPress?: (coordinate: LatLng) => void;
};

const riskColor = {
  safe: "#00c853",
  caution: "#ffab00",
  unsafe: "#d50000",
};

const SafeRouteMap = ({
  userLocation,
  destination,
  segments,
  selectedSegmentId,
  onMapLongPress,
}: SafeRouteMapProps) => {
  const mapPayload = useMemo(
    () => ({
      userLocation,
      destination,
      segments,
      selectedSegmentId,
      zoom: DEFAULT_ZOOM_LEVEL,
    }),
    [userLocation, destination, segments, selectedSegmentId]
  );

  const injectedJavaScript = `
    const payload = ${JSON.stringify(mapPayload)};
    const map = tt.map({
      key: "${process.env.EXPO_PUBLIC_TOMTOM_KEY ?? "YOUR_TOMTOM_KEY"}",
      container: "map",
      dragPan: true,
      zoom: payload.zoom,
      center: payload.userLocation
        ? [payload.userLocation.longitude, payload.userLocation.latitude]
        : [0, 0],
    });
    map.addControl(new tt.FullscreenControl());
    map.addControl(new tt.NavigationControl());

    const drawSegments = () => {
      payload.segments.forEach(segment => {
        const coordinates = segment.coordinates.map(c => [c.longitude, c.latitude]);
        const line = new tt.Polyline({
          geometry: {
            type: "LineString",
            coordinates,
          },
          style: {
            color: "${riskColor.safe}",
            width: segment.id === payload.selectedSegmentId ? 8 : 5,
          },
        });
        line.addTo(map);
      });
    };
    drawSegments();

    if (payload.userLocation) {
      new tt.Marker({ color: "#1976d2" })
        .setLngLat([payload.userLocation.longitude, payload.userLocation.latitude])
        .addTo(map);
    }
    if (payload.destination) {
      new tt.Marker({ color: "#d50000" })
        .setLngLat([payload.destination.longitude, payload.destination.latitude])
        .addTo(map);
    }

    map.on("contextmenu", (event) => {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: "longPress",
        payload: { latitude: event.lngLat.lat, longitude: event.lngLat.lng }
      }));
    });
    true;
  `;

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={["*"]}
        source={{
          html: `
            <html>
              <head>
                <meta name="viewport" content="initial-scale=1, maximum-scale=1" />
                <link rel="stylesheet" href="https://api.tomtom.com/maps-sdk-for-web/cdn/6.x/6.32.0/maps/maps.css" />
                <style>
                  body, #map { margin: 0; padding: 0; width: 100%; height: 100%; }
                </style>
              </head>
              <body>
                <div id="map"></div>
                <script src="https://api.tomtom.com/maps-sdk-for-web/cdn/6.x/6.32.0/maps/maps-web.min.js"></script>
              </body>
            </html>
          `,
        }}
        onMessage={(event) => {
          if (!onMapLongPress) return;
          const data = JSON.parse(event.nativeEvent.data);
          if (data.type === "longPress") {
            onMapLongPress(data.payload);
          }
        }}
        injectedJavaScript={injectedJavaScript}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 16,
  },
});

export default memo(SafeRouteMap);



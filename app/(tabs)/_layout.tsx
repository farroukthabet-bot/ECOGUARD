import { Tabs } from "expo-router";
import React from "react";
import { View, StyleSheet, ImageBackground, TouchableOpacity, Text, Dimensions, Image } from "react-native";
import { Home } from "lucide-react-native";
import Colors from "@/constants/colors";
import { useRouter, usePathname } from "expo-router";

const { width } = Dimensions.get("window");
const TAB_BAR_HEIGHT = 90;
const SCAN_BUTTON_COLOR = "#011C2F";

export default function TabLayout() {
  const router = useRouter();
  const pathname = usePathname();

  // Get active tab from pathname
  const getActiveTab = () => {
    if (pathname.includes("/dashboard")) return "home";
    if (pathname.includes("/devices")) return "devices";
    if (pathname.includes("/scan")) return "scan";
    if (pathname.includes("/alerts")) return "alerts";
    if (pathname.includes("/settings")) return "settings";
    return "home";
  };

  const activeTab = getActiveTab();

  const tabs: Array<{ key: string; title: string; icon: any; route: "/(tabs)/dashboard" | "/(tabs)/devices" | "/(tabs)/scan" | "/(tabs)/alerts" | "/(tabs)/settings"; isMiddle?: boolean }> = [
    { key: "home", title: "Home", icon: Home, route: "/(tabs)/dashboard" },
    { key: "devices", title: "Devices", icon: require("@/assets/images/devices.png"), route: "/(tabs)/devices" },
    { key: "scan", title: "Scan", icon: require("@/assets/images/scan.png"), route: "/(tabs)/scan", isMiddle: true },
    { key: "alerts", title: "Alerts", icon: require("@/assets/images/alerts.png"), route: "/(tabs)/alerts" },
    { key: "settings", title: "Settings", icon: require("@/assets/images/settings.png"), route: "/(tabs)/settings" },
  ];

  return (
    <View style={styles.container}>
      {/* Main Content - Tabs handles its own content */}
      <Tabs 
        screenOptions={{ 
          headerShown: false,
          contentStyle: { paddingBottom: TAB_BAR_HEIGHT - 20 }
        }}
      >
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.key}
            name={tab.key === "home" ? "dashboard" : tab.key}
            options={{ href: null }}
          />
        ))}
      </Tabs>

      {/* Custom Tab Bar with PNG background */}
      <View style={styles.tabBarContainer}>
        {/* Background Image */}
        <ImageBackground
          source={require("@/assets/images/bottomnavbar.png")}
          style={styles.backgroundImage}
          resizeMode="stretch"
        >
          {/* Overlay for the wavy shape */}
          <View style={styles.imageOverlay} />
        </ImageBackground>

        {/* Tab Items */}
        <View style={styles.tabItemsContainer}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const color = isActive ? SCAN_BUTTON_COLOR : Colors.gray;

            if (tab.isMiddle) {
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={styles.middleButtonContainer}
                  onPress={() => router.push(tab.route)}
                  activeOpacity={0.8}
                >
                  <View />
                  <ImageBackground source={require("@/assets/images/qrscan.png")} style={styles.middleButtonBg} imageStyle={styles.middleButtonImage}>
                    <Image source={require("@/assets/images/scan.png")} style={{ width: 28, height: 28, tintColor: Colors.white }} resizeMode="contain" />
                  </ImageBackground>
                </TouchableOpacity>
              );
            }

            return (
              <TouchableOpacity
                key={tab.key}
                style={styles.tabItem}
                onPress={() => router.push(tab.route)}
                activeOpacity={0.7}
              >
                {typeof tab.icon === "number" ? (
                  <Image source={tab.icon} style={[styles.icon, { tintColor: color }]} resizeMode="contain" />
                ) : (
                  <tab.icon color={color} size={24} />
                )}
                <Text style={[styles.tabLabel, { color }]}>{tab.title}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBarContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: TAB_BAR_HEIGHT + 10,
    backgroundColor: "transparent",
  },
  backgroundImage: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: TAB_BAR_HEIGHT + 30,
    width: width,
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
  },
  tabItemsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: TAB_BAR_HEIGHT,
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    flex: 1,
  },
  icon: {
    width: 24,
    height: 24,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
    fontFamily: "Poppins-SemiBold",
  },
  middleButtonContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 100,
    height: 100,
    marginBottom: 30,
  },
  middleButtonBg: {
    top: 20,
    width: 100,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  middleButtonImage: {
    top: 7,
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  scanButtonGlow: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: SCAN_BUTTON_COLOR,
    opacity: 0.1,
  },
});
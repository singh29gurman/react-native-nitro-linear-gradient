require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))
ios_version = defined?(min_ios_version_supported) ? min_ios_version_supported : "15.1"

Pod::Spec.new do |s|
  s.name         = "NitroLinearGradient"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]
  s.source       = { :git => package["repository"]["url"].sub(/\Agit\+/, ""), :tag => "v#{s.version}" }
  s.platforms    = { :ios => ios_version }

  s.source_files = ["ios/**/*.{swift,h,m,mm}"]
  s.frameworks   = ["UIKit", "QuartzCore", "Foundation"]

  load File.join(__dir__, "nitrogen/generated/ios/NitroLinearGradient+autolinking.rb")
  add_nitrogen_files(s)

  install_modules_dependencies(s)
end

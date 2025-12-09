settings {
    logfile    = "/var/log/lsyncd/lsyncd.log",
    statusFile = "/var/log/lsyncd/lsyncd.status",
    statusInterval = 2,
    nodaemon = false
}

local host = "43.128.81.191"
local targetDir = "/www/wwwlogs"

sync {
  default.rsyncssh,
  source = "/www/wwwlogs",
  host = host,
  targetdir = targetDir,
  rsync = {
    archive = true,
    compress = true,
    verbose = true,
    _extra = {"--inplace", "--chmod=F644", "--no-whole-file"}
  },
  delay = 1,
  exclude = {
    "*.error.log",
    "*~",
    ".*.swp"
  },
  -- include only required logs (other files will still sync unless excluded)
}


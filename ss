[33mdc7461a[m[33m ([m[1;36mHEAD[m[33m -> [m[1;32mdev-Inesh/View-available-mini-apps[m[33m, [m[1;31morigin/dev-Inesh/View-available-mini-apps[m[33m)[m Implement mini-app store and app space features
 .../backend/controller/AppSpaceController.java     |  55 [32m+++++++++[m
 .../backend/controller/StoreController.java        |  32 [32m+++++[m
 .../blendah/backend/dto/AppSpaceItemResponse.java  |  14 [32m+++[m
 .../com/blendah/backend/dto/DashboardResponse.java |  11 [32m++[m
 .../com/blendah/backend/model/AppSpaceEntry.java   |  38 [32m++++++[m
 .../backend/repository/AppSpaceRepository.java     |  13 [32m+++[m
 .../blendah/backend/service/AppSpaceService.java   | 130 [32m+++++++++++++++++++++[m
 .../backend/service/CurrentUserService.java        |  56 [32m+++++++++[m
 .../blendah/backend/service/MiniAppService.java    |  19 [32m++[m[31m-[m
 .../com/blendah/backend/service/StoreService.java  |  61 [32m++++++++++[m
 10 files changed, 418 insertions(+), 11 deletions(-)

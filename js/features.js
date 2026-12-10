// Site content. Adding a feature or a capture is an edit to this file only.
//
// VIEWS: one entry per viewport capture. `label` uses the engine's own debug view names.
// FEATURES: one entry per row in the hierarchy. Row kinds: check, num, vec3, combo, text.

const REPO = "https://github.com/oxylusengine/Oxylus";

const VIEWS = [
  { id: "lit", label: "None", src: "assets/captures/sponza-lit.webp", alt: "Sponza atrium rendered with full lighting" },
  {
    id: "triangles",
    label: "Triangles",
    src: "assets/captures/sponza-triangles.webp",
    alt: "The same scene with every triangle drawn in a different colour",
  },
  {
    id: "overdraw",
    label: "Overdraw",
    src: "assets/captures/sponza-overdraw.webp",
    alt: "The same scene shaded by how many times each pixel was drawn",
  },
];

const EDITOR_SHOT = {
  src: "assets/captures/editor.webp",
  alt: "The Oxylus editor with the scene hierarchy, viewport, inspector and content browser",
};

const FEATURES = [
  {
    id: "oxylus",
    name: "Oxylus",
    type: "Engine",
    view: "lit",
    components: [
      {
        name: "Design goals",
        rows: [
          { label: "2D and 3D", kind: "check", value: true },
          { label: "data_driven", kind: "text", value: "flecs ECS" },
          { label: "modular", kind: "check", value: true },
          { label: "multithreaded", kind: "check", value: true },
          { label: "code_first", kind: "check", value: true },
          { label: "editor", kind: "combo", value: "Optional" },
        ],
      },
      {
        name: "Build",
        rows: [
          { label: "language", kind: "text", value: "C++23" },
          { label: "graphics_api", kind: "text", value: "Vulkan" },
          { label: "build_system", kind: "text", value: "Xmake" },
          { label: "license", kind: "text", value: "Apache 2.0" },
        ],
      },
    ],
    desc: [
      "Oxylus is a data-driven game engine written in C++ for 2D and 3D games. It is free and open source.",
      "The engine is built on an entity component system, and the editor is optional: a whole game can be written in code, with the editor used only where it saves time.",
      "Oxylus is in early development. Features and documentation are still missing, and the C++ and C# APIs will change in breaking ways.",
    ],
    links: [
      { label: "Source on GitHub", href: REPO },
      { label: "Documentation", href: REPO + "/tree/main/docs" },
    ],
  },

  // ---- Renderer ----
  {
    id: "renderer/meshlets",
    group: "Renderer",
    name: "Meshlet rendering",
    type: "Renderer",
    view: "triangles",
    components: [
      {
        name: "Rasterization",
        rows: [
          { label: "mesh_shaders", kind: "text", value: "VK_EXT_mesh_shader" },
          { label: "compute_fallback", kind: "check", value: true },
        ],
      },
      {
        name: "Culling",
        rows: [
          { label: "frustum", kind: "check", value: true },
          { label: "occlusion", kind: "check", value: true },
          { label: "triangle", kind: "check", value: true },
        ],
      },
      {
        name: "Level of detail",
        rows: [
          { label: "generation", kind: "combo", value: "Automatic" },
          { label: "selection", kind: "combo", value: "Automatic" },
        ],
      },
    ],
    desc: [
      "Geometry is split into meshlets and drawn through VK_EXT_mesh_shader where the GPU supports it, with a compute-based path for hardware that does not.",
      "Meshlets and triangles are culled against the frustum and against occluders before they are drawn. Levels of detail are generated when a model is imported and picked per frame.",
      "Switch the viewport's Visualization to Triangles or Overdraw to see the result on this scene.",
    ],
    links: [{ label: "Renderer source", href: REPO + "/tree/main/Oxylus" }],
  },
  {
    id: "renderer/ddgi",
    group: "Renderer",
    name: "Global illumination",
    type: "Renderer",
    view: "lit",
    components: [
      {
        name: "ProbeVolumeComponent",
        rows: [
          { label: "probe_counts", kind: "vec3", value: ["32", "32", "32"] },
          { label: "probe_range", kind: "vec3", value: ["64.00", "64.00", "64.00"] },
          { label: "cascade_count", kind: "num", value: "6" },
          { label: "cascade_blend", kind: "num", value: "0.300" },
          { label: "follow_camera", kind: "check", value: true },
        ],
      },
    ],
    desc: [
      "Indirect lighting is computed in real time with dynamic diffuse global illumination (DDGI), so bounced light follows moving lights and geometry without baking.",
      "A probe volume is a component on an entity. It can use several cascades and follow the camera. The values shown are the component's defaults.",
    ],
    links: [],
  },
  {
    id: "renderer/shadows",
    group: "Renderer",
    name: "Virtual shadow maps",
    type: "Renderer",
    view: "lit",
    components: [
      {
        name: "LightComponent",
        rows: [
          { label: "type", kind: "combo", value: "Directional" },
          { label: "intensity", kind: "num", value: "10.000" },
          { label: "cast_shadows", kind: "check", value: true },
          { label: "maximum_shadow_distance", kind: "num", value: "1000.000" },
          { label: "minimum_shadow_distance", kind: "num", value: "0.010" },
          { label: "first_clipmap_width", kind: "num", value: "10.000" },
          { label: "clipmap_selection_bias", kind: "num", value: "-0.500" },
        ],
      },
      {
        name: "ContactShadows",
        rows: [{ label: "strength", kind: "num", value: "1.000" }],
      },
    ],
    desc: [
      "Directional, point and spot lights cast shadows through virtual shadow maps, which spend shadow resolution only where the camera can see it.",
      "Contact shadows add the fine detail close to where objects touch. The values shown are the sun light in this scene.",
      "The virtual shadow map implementation is by Matěj Sakmary.",
    ],
    links: [{ label: "Matěj Sakmary on GitHub", href: "https://github.com/MatejSakmary" }],
  },
  {
    id: "renderer/ao",
    group: "Renderer",
    name: "Ambient occlusion",
    type: "Renderer",
    view: "lit",
    components: [
      {
        name: "Ambient occlusion",
        rows: [
          { label: "technique", kind: "text", value: "GT-VBAO" },
          { label: "baked_occlusion", kind: "check", value: true },
        ],
      },
    ],
    desc: [
      "Screen-space ambient occlusion uses GT-VBAO, ground-truth ambient occlusion with visibility bitmasks, and is combined with the occlusion baked into materials.",
    ],
    links: [{ label: "GT-VBAO write-up", href: "https://cdrinmatane.github.io/posts/ssaovb-code/" }],
  },
  {
    id: "renderer/atmosphere",
    group: "Renderer",
    name: "Sky and atmosphere",
    type: "Renderer",
    view: "lit",
    components: [
      {
        name: "AtmosphereComponent",
        rows: [{ label: "rayleigh_scattering", kind: "vec3", value: ["6.60", "12.34", "39.41"] }],
      },
      {
        name: "Fog",
        rows: [
          { label: "HeightFogComponent", kind: "check", value: true },
          { label: "FogVolumeComponent", kind: "check", value: true },
        ],
      },
    ],
    desc: [
      "The sky is a physically based atmosphere model driven by the sun light, so time of day comes from rotating one entity.",
      "Height fog and local fog volumes are separate components that can be added to a scene.",
    ],
    links: [],
  },
  {
    id: "renderer/post",
    group: "Renderer",
    name: "Post-processing",
    type: "Renderer",
    view: "lit",
    components: [
      {
        name: "Effects",
        rows: [
          { label: "bloom", kind: "check", value: true },
          { label: "depth_of_field", kind: "check", value: true },
          { label: "hdr", kind: "check", value: true },
          { label: "tonemapping", kind: "check", value: true },
          { label: "auto_exposure", kind: "check", value: true },
          { label: "chromatic_aberration", kind: "check", value: true },
          { label: "film_grain", kind: "check", value: true },
          { label: "vignette", kind: "check", value: true },
          { label: "sharpen", kind: "check", value: true },
        ],
      },
    ],
    desc: [
      "The frame is rendered in HDR and finished with physically based bloom and depth of field, tonemapping and auto exposure.",
      "Chromatic aberration, film grain, vignette and sharpening are available as separate effects.",
    ],
    links: [],
  },
  {
    id: "renderer/particles",
    group: "Renderer",
    name: "Particles",
    type: "Renderer",
    view: "lit",
    components: [
      {
        name: "ParticleSystemComponent",
        rows: [
          { label: "play_on_awake", kind: "check", value: true },
          { label: "simulation_speed", kind: "num", value: "1.000" },
          { label: "emission_rate_scale", kind: "num", value: "1.000" },
          { label: "velocity_offset", kind: "vec3", value: ["0.00", "0.00", "0.00"] },
          { label: "override_parameters", kind: "check", value: false },
        ],
      },
    ],
    desc: [
      "Particle systems are assets attached to an entity through a component. Each instance can scale its simulation speed and emission rate and override the system's parameters.",
      "The values shown are the component's defaults.",
    ],
    links: [],
  },
  {
    id: "renderer/2d",
    group: "Renderer",
    name: "2D rendering",
    type: "Renderer",
    view: "lit",
    components: [
      {
        name: "2D",
        rows: [
          { label: "SpriteComponent", kind: "check", value: true },
          { label: "SpriteAnimationComponent", kind: "check", value: true },
          { label: "tilemaps", kind: "check", value: true },
        ],
      },
    ],
    desc: [
      "2D games use the same renderer and the same entity component system as 3D ones. Sprites, sprite animations and tilemaps are supported.",
    ],
    links: [],
  },

  // ---- Simulation ----
  {
    id: "physics",
    group: "Simulation",
    name: "Physics",
    type: "Jolt",
    view: "lit",
    components: [
      {
        name: "RigidBodyComponent",
        rows: [{ label: "type", kind: "combo", value: "Dynamic" }],
      },
      {
        name: "Colliders",
        rows: [
          { label: "box", kind: "check", value: true },
          { label: "sphere", kind: "check", value: true },
          { label: "capsule", kind: "check", value: true },
          { label: "tapered_capsule", kind: "check", value: true },
          { label: "cylinder", kind: "check", value: true },
          { label: "mesh", kind: "check", value: true },
        ],
      },
      {
        name: "CharacterControllerComponent",
        rows: [{ label: "available", kind: "check", value: true }],
      },
    ],
    desc: [
      "Physics runs on Jolt and is multithreaded. Rigid bodies can be static, kinematic or dynamic, and their degrees of freedom can be restricted per axis.",
      "Collider shapes and a character controller are plain components added to an entity.",
    ],
    links: [{ label: "Jolt Physics", href: "https://github.com/jrouwe/JoltPhysics" }],
  },
  {
    id: "audio",
    group: "Simulation",
    name: "Audio",
    type: "miniaudio",
    view: "lit",
    components: [
      {
        name: "Audio",
        rows: [
          { label: "spatial_3d", kind: "check", value: true },
          { label: "AudioSourceComponent", kind: "check", value: true },
          { label: "AudioListenerComponent", kind: "check", value: true },
        ],
      },
    ],
    desc: ["3D positional audio is built on miniaudio. Sources and listeners are components on entities in the scene."],
    links: [{ label: "miniaudio", href: "https://github.com/mackron/miniaudio" }],
  },
  {
    id: "networking",
    group: "Simulation",
    name: "Networking",
    type: "enet",
    view: "lit",
    components: [
      {
        name: "Networking",
        rows: [{ label: "transport", kind: "text", value: "enet (UDP)" }],
      },
    ],
    desc: ["Networking is built on enet, a thin reliable layer over UDP."],
    links: [{ label: "enet", href: "https://github.com/zpl-c/enet" }],
  },

  // ---- Tools ----
  {
    id: "scripting",
    group: "Tools",
    name: "C# scripting",
    type: "flecs",
    view: "lit",
    tab: "script",
    components: [
      {
        name: "Scripting",
        rows: [
          { label: "language", kind: "text", value: "C#" },
          { label: "ecs", kind: "text", value: "flecs" },
          { label: "systems", kind: "check", value: true },
          { label: "events", kind: "check", value: true },
          { label: "behaviours", kind: "check", value: true },
        ],
      },
    ],
    desc: [
      "Gameplay can be written entirely in C#. Scripts declare components and systems with attributes, and the systems run inside the same flecs world as the engine's own.",
      "C++ is only needed for app initialization and custom rendering.",
      "The Script tab below shows a system from the engine's test game.",
    ],
    links: [
      { label: "Scripting source", href: REPO + "/tree/main/OxylusScriptingDotNet" },
      { label: "flecs", href: "https://github.com/SanderMertens/flecs" },
    ],
  },
  {
    id: "editor",
    group: "Tools",
    name: "Editor",
    type: "Dear ImGui",
    shot: "editor",
    components: [
      {
        name: "Panels",
        rows: [
          { label: "scene_hierarchy", kind: "check", value: true },
          { label: "viewport", kind: "check", value: true },
          { label: "inspector", kind: "check", value: true },
          { label: "content_browser", kind: "check", value: true },
          { label: "activity_log", kind: "check", value: true },
          { label: "console", kind: "check", value: true },
        ],
      },
    ],
    desc: [
      "The editor is built with Dear ImGui and is optional. It has a scene hierarchy, a viewport with debug visualizations, a component inspector and a content browser.",
      "This site copies its layout, colours and fonts.",
    ],
    links: [
      { label: "Editor source", href: REPO + "/tree/main/OxylusEditor" },
      { label: "Dear ImGui", href: "https://github.com/ocornut/imgui" },
    ],
  },
  {
    id: "platforms",
    group: "Tools",
    name: "Platforms",
    type: "Build",
    view: "lit",
    tab: "console",
    components: [
      {
        name: "Platforms",
        rows: [
          { label: "windows", kind: "check", value: true },
          { label: "linux", kind: "check", value: true },
          { label: "macos", kind: "text", value: "KosmicKrisp" },
        ],
      },
      {
        name: "Requirements",
        rows: [
          { label: "build_system", kind: "text", value: "Xmake" },
          { label: "sdk", kind: "text", value: "Vulkan SDK" },
          { label: "compiler", kind: "text", value: "C++23" },
        ],
      },
    ],
    desc: [
      "Oxylus builds on Windows, Linux and macOS. macOS runs Vulkan through KosmicKrisp.",
      "The Console tab below lists the commands to configure, build and run the editor.",
    ],
    links: [{ label: "Build instructions", href: REPO + "#building" }],
  },
];

const BUILD_LOG = [
  { level: "info", text: "Requirements: Xmake, the Vulkan SDK and a compiler that supports C++23." },
  { level: "cmd", text: "git clone https://github.com/oxylusengine/Oxylus.git" },
  { level: "cmd", text: "xmake f --toolchain=clang --runtimes=c++_static -m debug" },
  { level: "info", text: "Toolchains: clang-cl on Windows, nix-clang on NixOS, mac-clang on macOS." },
  { level: "info", text: "Modes: debug, release, dist. Optional: --profile (Tracy), --tests." },
  { level: "cmd", text: "xmake build" },
  { level: "cmd", text: "xmake r OxylusEditor" },
  { level: "warn", text: "Oxylus is in early development. Expect breaking API changes in C++ and C#." },
];

// From OxylusScriptingDotNet/managed/SmokeGame/Movement.cs
const SCRIPT_SAMPLE = `using System.Numerics;
using Oxylus;

[Component]
public struct Velocity
{
    public Vector3 Value;
}

[Component]
public struct Countdown
{
    public float Seconds;
    public int Ticks;
}

[Component]
public struct Expired;

public static class Movement
{
    [System(Phase.OnUpdate)]
    public static void Move(ref TransformComponent transform, in Velocity velocity, float deltaTime) =>
        transform.Position += velocity.Value * deltaTime;

    // runs after Move, and goes through the Entity API instead of its parameters
    [System(Phase.PostUpdate)]
    public static void Tick(Entity entity, ref Countdown countdown, float deltaTime)
    {
        countdown.Ticks++;
        countdown.Seconds -= deltaTime;
        if (countdown.Seconds > 0.0f || entity.Has<Expired>())
        {
            return;
        }

        entity.Add<Expired>();
        entity.Get<TransformComponent>().Scale = Vector3.Zero;
        entity.Modified<TransformComponent>();
        entity.Set(new Velocity { Value = Vector3.Zero });
    }
}
`;
